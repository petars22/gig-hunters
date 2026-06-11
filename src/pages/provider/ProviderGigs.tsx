import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Button,
  DatePicker,
  Input,
  InputNumber,
  Modal,
  Pagination,
  Radio,
  Select,
  Tag,
  message,
  Empty,
  Spin,
} from 'antd'
import dayjs from 'dayjs'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { isAxiosError } from 'axios'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCheck,
  faFilter,
  faPlus,
  faLocationDot,
  faClock,
  faMoneyBill,
  faBriefcase,
  faMagnifyingGlass,
} from '@fortawesome/free-solid-svg-icons'

import { GigStatus, gigService, formatGigRate, type Gig } from '@/services/gigService'
import { categoryService, type Category } from '@/services/categoryService'
import { useDebounce } from '@/hooks/useDebounce'

const PAGE_SIZE = 15
const SORT_OPTIONS = [
  { label: 'Newest', value: 'createdAt:desc' },
  { label: 'Oldest', value: 'createdAt:asc' },
  { label: 'Highest rate', value: 'rate:desc' },
  { label: 'Lowest rate', value: 'rate:asc' },
  { label: 'Deadline (soonest)', value: 'deadline:asc' },
] as const

const STATUS_OPTIONS = [
  { label: 'Open', value: GigStatus.Open },
  { label: 'Assigned', value: GigStatus.Assigned },
  { label: 'In progress', value: GigStatus.InProgress },
  { label: 'Completed', value: GigStatus.Completed },
  { label: 'Cancelled', value: GigStatus.Cancelled },
] as const

const gigSchema = z
  .object({
    title: z.string().min(5, 'Title must be at least 5 characters').max(140),
    description: z.string().min(20, 'Describe the work in at least 20 characters'),
    location: z.string().min(2, 'Location is required'),
    rateMode: z.enum(['fixed', 'negotiable']),
    hourlyRate: z
      .number({ message: 'Enter a rate' })
      .positive('Rate must be greater than zero')
      .optional(),
    deadline: z.string().optional(),
    categoryId: z.string().min(1, 'Pick a category'),
    subcategoryId: z.string().min(1, 'Pick a subcategory'),
  })
  .refine(
    data => data.rateMode === 'negotiable' || data.hourlyRate != null,
    { message: 'Enter a rate or choose negotiable', path: ['hourlyRate'] },
  )

type GigFormData = z.infer<typeof gigSchema>

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const statusColor: Record<Gig['status'], string> = {
  [GigStatus.Open]: 'green',
  [GigStatus.Assigned]: 'blue',
  [GigStatus.InProgress]: 'purple',
  [GigStatus.Completed]: 'default',
  [GigStatus.Cancelled]: 'red',
}

export default function ProviderGigs() {
  const navigate = useNavigate()
  const [gigs, setGigs] = useState<Gig[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search.trim(), 350)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>()
  const [statusFilter, setStatusFilter] = useState<Gig['status'] | undefined>()
  const [sort, setSort] = useState<string>('createdAt:desc')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [refreshKey, setRefreshKey] = useState(0)
  const [completingId, setCompletingId] = useState<string | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<GigFormData>({
    resolver: zodResolver(gigSchema),
    defaultValues: {
      title: '',
      description: '',
      location: '',
      rateMode: 'fixed',
      hourlyRate: undefined,
      deadline: undefined,
      categoryId: '',
      subcategoryId: '',
    },
  })

  const selectedCategoryId = watch('categoryId')
  const rateMode = watch('rateMode')

  const subcategoryOptions = useMemo(() => {
    const cat = categories.find(c => c.id === selectedCategoryId)
    return cat ? cat.subcategories : []
  }, [categories, selectedCategoryId])

  const categoryOptions = useMemo(
    () => categories.map(c => ({ label: c.name, value: c.name })),
    [categories],
  )

  const selectedFilterCount = [
    categoryFilter,
    statusFilter,
    sort !== 'createdAt:desc',
  ].filter(Boolean).length

  const hasActiveCriteria = Boolean(
    search || categoryFilter || statusFilter || sort !== 'createdAt:desc',
  )

  // Load categories once for the filter dropdown and create form.
  useEffect(() => {
    let cancelled = false
    categoryService
      .getAll()
      .then(res => {
        if (!cancelled) setCategories(res.data)
      })
      .catch(() => {
        if (!cancelled) message.error('Failed to load categories')
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Reset to the first page whenever a filter changes.
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, categoryFilter, statusFilter, sort])

  // Fetch the provider's gigs from the server with the current filters/paging.
  useEffect(() => {
    let cancelled = false
    setLoading(true)

    const [sortBy, sortDir] = sort.split(':') as [
      'rate' | 'deadline' | 'title' | 'createdAt',
      'asc' | 'desc',
    ]

    gigService
      .getMine({
        page,
        pageSize: PAGE_SIZE,
        search: debouncedSearch || undefined,
        categoryName: categoryFilter,
        status: statusFilter,
        sortBy,
        sortDescending: sortDir === 'desc',
      })
      .then(res => {
        if (cancelled) return
        setGigs(res.data.items)
        setTotal(res.data.totalCount)
      })
      .catch(() => {
        if (!cancelled) message.error('Failed to load gigs')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [page, debouncedSearch, categoryFilter, statusFilter, sort, refreshKey])

  const openCreate = () => {
    reset({
      title: '',
      description: '',
      location: '',
      rateMode: 'fixed',
      hourlyRate: undefined,
      deadline: undefined,
      categoryId: '',
      subcategoryId: '',
    })
    setModalOpen(true)
  }

  const onSubmit = async (data: GigFormData) => {
    try {
      setSubmitting(true)
      const negotiable = data.rateMode === 'negotiable'
      await gigService.create({
        title: data.title,
        description: data.description,
        location: data.location,
        hourlyRate: negotiable ? null : data.hourlyRate ?? null,
        isRateNegotiable: negotiable,
        deadline: data.deadline
          ? new Date(data.deadline).toISOString()
          : null,
        subcategoryId: data.subcategoryId,
      })
      setModalOpen(false)
      message.success('Gig created')
      // Show the newest gig first by resetting to the default view.
      setSearch('')
      setCategoryFilter(undefined)
      setStatusFilter(undefined)
      setSort('createdAt:desc')
      setPage(1)
      setRefreshKey(k => k + 1)
    } catch (err) {
      if (isAxiosError(err)) {
        message.error(err.response?.data?.message ?? 'Failed to create gig')
      } else {
        throw err
      }
    } finally {
      setSubmitting(false)
    }
  }

  const completeGig = async (gig: Gig) => {
    try {
      setCompletingId(gig.id)
      const { data: completed } = await gigService.complete(gig.id)
      setGigs(prev => prev.map(item => item.id === completed.id ? completed : item))
      message.success('Gig marked as completed')
    } catch (err) {
      if (isAxiosError(err)) {
        message.error(err.response?.data?.message ?? 'Failed to complete gig')
      } else {
        throw err
      }
    } finally {
      setCompletingId(null)
    }
  }

  const clearFilters = () => {
    setCategoryFilter(undefined)
    setStatusFilter(undefined)
    setSort('createdAt:desc')
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My gigs</h1>
          <p className="mt-1 text-slate-500">
            Manage the work you're hiring freelancers for.
          </p>
        </div>
        <Button
          type="primary"
          size="large"
          icon={<FontAwesomeIcon icon={faPlus} />}
          onClick={openCreate}
        >
          New gig
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Input
          size="large"
          allowClear
          placeholder="Search your gigs by title, location…"
          prefix={
            <FontAwesomeIcon icon={faMagnifyingGlass} className="text-slate-400" />
          }
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1"
        />
        <Button
          size="large"
          type={filtersOpen ? 'primary' : 'default'}
          icon={<FontAwesomeIcon icon={faFilter} />}
          onClick={() => setFiltersOpen(open => !open)}
        >
          {selectedFilterCount > 0 ? `Filters (${selectedFilterCount})` : 'Filters'}
        </Button>
      </div>

      {filtersOpen && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Filters
          </span>

          <div className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 ring-1 ring-slate-200">
            <span className="text-sm text-slate-500">Category</span>
            <Select
              size="small"
              variant="borderless"
              allowClear
              placeholder="Any"
              className="min-w-36"
              value={categoryFilter}
              onChange={value => setCategoryFilter(value)}
              options={categoryOptions}
              popupMatchSelectWidth={false}
            />
          </div>

          <div className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 ring-1 ring-slate-200">
            <span className="text-sm text-slate-500">Status</span>
            <Select
              size="small"
              variant="borderless"
              allowClear
              placeholder="Any"
              className="min-w-32"
              value={statusFilter}
              onChange={value => setStatusFilter(value)}
              options={STATUS_OPTIONS.map(o => ({ label: o.label, value: o.value }))}
              popupMatchSelectWidth={false}
            />
          </div>

          <div className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 ring-1 ring-slate-200">
            <span className="text-sm text-slate-500">Sort</span>
            <Select
              size="small"
              variant="borderless"
              className="min-w-36"
              value={sort}
              onChange={value => setSort(value)}
              options={SORT_OPTIONS.map(o => ({ label: o.label, value: o.value }))}
              popupMatchSelectWidth={false}
            />
          </div>

          <Button
            type="text"
            size="small"
            disabled={selectedFilterCount === 0}
            onClick={clearFilters}
          >
            Clear
          </Button>
        </div>
      )}

      <div className="mt-2 text-sm text-slate-500">
        {loading
          ? 'Loading gigs…'
          : `${total} ${total === 1 ? 'gig' : 'gigs'}`}
      </div>

      <div className="mt-4">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spin />
          </div>
        ) : gigs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl py-16">
            {hasActiveCriteria ? (
              <Empty
                description="No gigs match your filters"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            ) : (
              <Empty
                description="You haven't posted any gigs yet"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              >
                <Button type="primary" onClick={openCreate}>
                  Post your first gig
                </Button>
              </Empty>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {gigs.map(gig => (
              <article
                key={gig.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/provider/gigs/${gig.id}`)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    navigate(`/provider/gigs/${gig.id}`)
                  }
                }}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-3 cursor-pointer transition hover:border-indigo-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-slate-900 leading-snug">
                    {gig.title}
                  </h3>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-xs font-medium text-indigo-700 bg-indigo-50 px-2 py-1 rounded-full whitespace-nowrap">
                      {formatGigRate(gig)}
                    </span>
                    <Tag color={statusColor[gig.status]} className="!m-0">
                      {gig.status}
                    </Tag>
                  </div>
                </div>

                <p className="text-sm text-slate-600 line-clamp-3">
                  {gig.description}
                </p>

                <div className="text-xs text-slate-500 flex flex-wrap gap-3 mt-auto pt-2 border-t border-slate-100">
                  <span className="flex items-center gap-1.5">
                    <FontAwesomeIcon icon={faBriefcase} className="text-slate-400" />
                    {gig.categoryName} • {gig.subcategoryName}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <FontAwesomeIcon icon={faLocationDot} className="text-slate-400" />
                    {gig.location}
                  </span>
                  {gig.deadline && (
                    <span className="flex items-center gap-1.5">
                      <FontAwesomeIcon icon={faClock} className="text-slate-400" />
                      Due {formatDate(gig.deadline)}
                    </span>
                  )}
                </div>

                {(gig.status === GigStatus.Assigned || gig.status === GigStatus.InProgress) && (
                  <Button
                    type="primary"
                    icon={<FontAwesomeIcon icon={faCheck} />}
                    loading={completingId === gig.id}
                    onClick={e => {
                      e.stopPropagation()
                      completeGig(gig)
                    }}
                  >
                    Mark completed
                  </Button>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      {total > PAGE_SIZE && (
        <div className="mt-6 flex justify-center">
          <Pagination
            current={page}
            pageSize={PAGE_SIZE}
            total={total}
            showSizeChanger={false}
            onChange={setPage}
          />
        </div>
      )}

      <Modal
        title="Create a new gig"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
        width={640}
      >
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4 mt-2"
        >
          <div>
            <label className="text-sm font-medium text-slate-700">Title</label>
            <Controller
              name="title"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  placeholder="e.g. Build a landing page in React"
                  status={errors.title ? 'error' : ''}
                />
              )}
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">
              Description
            </label>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <Input.TextArea
                  {...field}
                  rows={4}
                  placeholder="Describe scope, deliverables, tech stack…"
                  status={errors.description ? 'error' : ''}
                />
              )}
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700">
                Category
              </label>
              <Controller
                name="categoryId"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    className="w-full"
                    placeholder="Pick a category"
                    status={errors.categoryId ? 'error' : ''}
                    onChange={value => {
                      field.onChange(value)
                      setValue('subcategoryId', '')
                    }}
                    options={categories.map(c => ({
                      label: c.name,
                      value: c.id,
                    }))}
                  />
                )}
              />
              {errors.categoryId && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.categoryId.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">
                Subcategory
              </label>
              <Controller
                name="subcategoryId"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    className="w-full"
                    placeholder={
                      selectedCategoryId ? 'Pick a subcategory' : 'Choose category first'
                    }
                    disabled={!selectedCategoryId}
                    status={errors.subcategoryId ? 'error' : ''}
                    options={subcategoryOptions.map(s => ({
                      label: s.name,
                      value: s.id,
                    }))}
                  />
                )}
              />
              {errors.subcategoryId && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.subcategoryId.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700">
                Location
              </label>
              <Controller
                name="location"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    placeholder="Remote, Berlin, NYC…"
                    status={errors.location ? 'error' : ''}
                  />
                )}
              />
              {errors.location && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.location.message}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 flex items-center gap-1">
                <FontAwesomeIcon icon={faMoneyBill} className="text-slate-400" />
                Hourly rate (USD)
              </label>
              <Controller
                name="rateMode"
                control={control}
                render={({ field }) => (
                  <Radio.Group
                    {...field}
                    optionType="button"
                    buttonStyle="solid"
                    className="mt-1 mb-2"
                  >
                    <Radio.Button value="fixed">Fixed rate</Radio.Button>
                    <Radio.Button value="negotiable">Negotiable</Radio.Button>
                  </Radio.Group>
                )}
              />
              {rateMode === 'fixed' ? (
                <>
                  <Controller
                    name="hourlyRate"
                    control={control}
                    render={({ field }) => (
                      <InputNumber
                        {...field}
                        className="w-full"
                        min={1}
                        step={1}
                        placeholder="50"
                        status={errors.hourlyRate ? 'error' : ''}
                      />
                    )}
                  />
                  {errors.hourlyRate && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.hourlyRate.message}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-sm text-slate-500">
                  Rate will be discussed with the hunter.
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">
              Deadline <span className="text-slate-400">(optional)</span>
            </label>
            <Controller
              name="deadline"
              control={control}
              render={({ field }) => (
                <DatePicker
                  showTime
                  className="w-full"
                  value={field.value ? dayjs(field.value) : null}
                  onChange={d => field.onChange(d ? d.toISOString() : undefined)}
                  status={errors.deadline ? 'error' : ''}
                />
              )}
            />
            {errors.deadline && (
              <p className="text-red-500 text-sm mt-1">
                {errors.deadline.message}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              Create gig
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
