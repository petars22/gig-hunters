import { useEffect, useState } from 'react'
import { Button, Empty, Spin, Tag, message } from 'antd'
import { Link, useParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowLeft,
  faBriefcase,
  faBuilding,
  faCalendarCheck,
  faClock,
  faEnvelope,
  faGlobe,
  faLocationDot,
  faPaperPlane,
} from '@fortawesome/free-solid-svg-icons'

import { GigStatus, gigService, formatGigRate, type Gig } from '@/services/gigService'
import ApplyGigModal from './components/ApplyGigModal'

const statusColor: Record<Gig['status'], string> = {
  [GigStatus.Open]: 'green',
  [GigStatus.Assigned]: 'blue',
  [GigStatus.InProgress]: 'purple',
  [GigStatus.Completed]: 'default',
  [GigStatus.Cancelled]: 'red',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function HunterGigDetail() {
  const { gigId } = useParams()
  const [gig, setGig] = useState<Gig | null>(null)
  const [loading, setLoading] = useState(true)
  const [applyOpen, setApplyOpen] = useState(false)
  const [applied, setApplied] = useState(false)

  useEffect(() => {
    if (!gigId) return
    let cancelled = false

    gigService
      .getById(gigId)
      .then(response => {
        if (!cancelled) setGig(response.data)
      })
      .catch(() => {
        if (!cancelled) message.error('Failed to load gig')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [gigId])

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spin />
      </div>
    )
  }

  if (!gig) {
    return (
      <div className="p-6">
        <div className="bg-white border border-slate-200 rounded-xl py-16">
          <Empty description="Gig not found" />
        </div>
      </div>
    )
  }

  const providerName = gig.provider?.companyName || gig.provider?.username || 'Provider'

  return (
    <div className="p-6">
      <Link to="/hunter/gigs" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-700">
        <FontAwesomeIcon icon={faArrowLeft} />
        Back to browse gigs
      </Link>

      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-bold text-slate-900">
              {gig.title}
            </h1>
            <Tag color={statusColor[gig.status]}>{gig.status}</Tag>
          </div>
          <p className="mt-2 text-slate-500">
            Posted by {providerName}
          </p>
        </div>
        <Button
          type="primary"
          size="large"
          disabled={applied || gig.status !== GigStatus.Open}
          icon={<FontAwesomeIcon icon={faPaperPlane} />}
          onClick={() => setApplyOpen(true)}
        >
          {applied ? 'Applied' : 'Apply'}
        </Button>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_380px]">
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <div className="flex flex-wrap gap-2">
            <Tag color="geekblue">{gig.categoryName}</Tag>
            <Tag>{gig.subcategoryName}</Tag>
          </div>

          <h2 className="mt-6 text-xl font-semibold text-slate-900">
            Gig description
          </h2>
          <p className="mt-3 text-slate-700 leading-7 whitespace-pre-line">
            {gig.description}
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            <div className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <FontAwesomeIcon icon={faLocationDot} />
                Location
              </div>
              <div className="mt-2 font-semibold text-slate-900">{gig.location}</div>
            </div>
            <div className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <FontAwesomeIcon icon={faCalendarCheck} />
                Deadline
              </div>
              <div className="mt-2 font-semibold text-slate-900">{gig.deadline ? formatDate(gig.deadline) : 'No deadline'}</div>
            </div>
            <div className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <FontAwesomeIcon icon={faBriefcase} />
                Rate
              </div>
              <div className="mt-2 font-semibold text-indigo-700">{formatGigRate(gig)}</div>
            </div>
            <div className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <FontAwesomeIcon icon={faClock} />
                Posted
              </div>
              <div className="mt-2 font-semibold text-slate-900">{formatDate(gig.createdAt)}</div>
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold text-slate-900">Provider</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faBuilding} className="text-slate-400" />
                <span className="font-medium text-slate-900">{providerName}</span>
              </div>
              {gig.provider?.email && (
                <div className="flex items-center gap-2">
                  <FontAwesomeIcon icon={faEnvelope} className="text-slate-400" />
                  {gig.provider.email}
                </div>
              )}
              {gig.provider?.website && (
                <a
                  href={gig.provider.website}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-indigo-700 hover:text-indigo-900"
                >
                  <FontAwesomeIcon icon={faGlobe} />
                  {gig.provider.website}
                </a>
              )}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold text-slate-900">Gig details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Status</dt>
                <dd className="font-medium text-slate-900">{gig.status}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Category</dt>
                <dd className="font-medium text-slate-900 text-right">{gig.categoryName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Subcategory</dt>
                <dd className="font-medium text-slate-900 text-right">{gig.subcategoryName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Created</dt>
                <dd className="font-medium text-slate-900 text-right">{formatDateTime(gig.createdAt)}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>

      <ApplyGigModal
        gig={gig}
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        onApplied={() => setApplied(true)}
      />
    </div>
  )
}