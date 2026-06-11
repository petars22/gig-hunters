import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Empty, Input, Pagination, Select, Spin, Tag, message } from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faMagnifyingGlass,
  faLocationDot,
  faClock,
  faBriefcase,
  faPaperPlane,
} from '@fortawesome/free-solid-svg-icons'

import { gigService, formatGigRate, type Gig } from '@/services/gigService'
import { categoryService, type Category } from '@/services/categoryService'
import { useDebounce } from '@/hooks/useDebounce'
import ApplyGigModal from './components/ApplyGigModal'

const PAGE_SIZE = 12
const SORT_OPTIONS = [
  { label: 'Newest', value: 'createdAt:desc' },
  { label: 'Oldest', value: 'createdAt:asc' },
  { label: 'Highest rate', value: 'rate:desc' },
  { label: 'Lowest rate', value: 'rate:asc' },
  { label: 'Deadline (soonest)', value: 'deadline:asc' },
] as const

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const minutes = Math.round(diff / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days}d ago`
  return formatDate(iso)
}

export default function HunterGigs() {
  const navigate = useNavigate()
  const [gigs, setGigs] = useState<Gig[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search.trim(), 350)
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>()
  const [sort, setSort] = useState<string>('createdAt:desc')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [applyGig, setApplyGig] = useState<Gig | null>(null)
  const [appliedIds, setAppliedIds] = useState<Set<string>>(() => new Set())

  // Load categories once for the filter dropdown.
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
  }, [debouncedSearch, categoryFilter, sort])

  // Fetch gigs from the server with the current filters/paging.
  useEffect(() => {
    let cancelled = false
    setLoading(true)

    const [sortBy, sortDir] = sort.split(':') as [
      'rate' | 'deadline' | 'title' | 'createdAt',
      'asc' | 'desc',
    ]

    gigService
      .getAll({
        page,
        pageSize: PAGE_SIZE,
        search: debouncedSearch || undefined,
        categoryName: categoryFilter,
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
  }, [page, debouncedSearch, categoryFilter, sort])

  const categoryOptions = useMemo(
    () => categories.map(c => ({ label: c.name, value: c.name })),
    [categories],
  )

  return (
    <div className="p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold text-slate-900">Browse gigs</h1>
        <p className="text-slate-500">
          Find work that matches your skills.
        </p>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <Input
          size="large"
          allowClear
          placeholder="Search by title, skill, location…"
          prefix={
            <FontAwesomeIcon icon={faMagnifyingGlass} className="text-slate-400" />
          }
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1"
        />
        <Select
          size="large"
          allowClear
          placeholder="All categories"
          className="sm:w-64"
          value={categoryFilter}
          onChange={value => setCategoryFilter(value)}
          options={categoryOptions}
        />
        <Select
          size="large"
          className="sm:w-56"
          value={sort}
          onChange={value => setSort(value)}
          options={SORT_OPTIONS.map(o => ({ label: o.label, value: o.value }))}
        />
      </div>

      <div className="mt-2 text-sm text-slate-500">
        {loading
          ? 'Loading gigs…'
          : `${total} ${total === 1 ? 'gig' : 'gigs'} available`}
      </div>

      <div className="mt-4">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spin />
          </div>
        ) : gigs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl py-16">
            <Empty
              description="No gigs match your filters"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {gigs.map(gig => (
              <article
                key={gig.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/hunter/gigs/${gig.id}`)}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    navigate(`/hunter/gigs/${gig.id}`)
                  }
                }}
                className="group relative cursor-pointer bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition flex flex-col gap-3"
              >
                <div className="absolute inset-x-0 bottom-0 px-4 pt-8 pb-4 flex justify-end rounded-b-xl bg-gradient-to-t from-white via-white/95 to-transparent opacity-0 translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition">
                  <Button
                    type="primary"
                    disabled={appliedIds.has(gig.id)}
                    icon={<FontAwesomeIcon icon={faPaperPlane} />}
                    onClick={event => {
                      event.stopPropagation()
                      setApplyGig(gig)
                    }}
                  >
                    {appliedIds.has(gig.id) ? 'Applied' : 'Apply'}
                  </Button>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-slate-900 leading-snug group-hover:text-indigo-700 transition">
                    {gig.title}
                  </h3>
                  <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full whitespace-nowrap">
                    {formatGigRate(gig)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Tag color="geekblue" className="!m-0">
                    {gig.categoryName}
                  </Tag>
                  <Tag className="!m-0">{gig.subcategoryName}</Tag>
                </div>

                <p className="text-sm text-slate-600 line-clamp-3">
                  {gig.description}
                </p>

                <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1.5 mt-auto pt-3 border-t border-slate-100">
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
                  <span className="flex items-center gap-1.5">
                    <FontAwesomeIcon icon={faBriefcase} className="text-slate-400" />
                    Posted {relativeTime(gig.createdAt)}
                  </span>
                </div>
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

      <ApplyGigModal
        gig={applyGig}
        open={applyGig !== null}
        onClose={() => setApplyGig(null)}
        onApplied={id => setAppliedIds(prev => new Set(prev).add(id))}
      />
    </div>
  )
}
