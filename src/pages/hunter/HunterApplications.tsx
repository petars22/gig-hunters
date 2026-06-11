import { useEffect, useState } from 'react'
import { Button, Empty, Spin, Tag, message, type TableProps } from 'antd'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBriefcase,
  faCalendarCheck,
  faFileLines,
  faLocationDot,
} from '@fortawesome/free-solid-svg-icons'

import {
  GigApplicationStatus,
  gigService,
  formatGigRate,
  type MyGigApplication,
} from '@/services/gigService'
import DataTable from '@/components/ui/DataTable'

const statusColor: Record<MyGigApplication['status'], string> = {
  [GigApplicationStatus.Pending]: 'gold',
  [GigApplicationStatus.UnderReview]: 'blue',
  [GigApplicationStatus.Accepted]: 'green',
  [GigApplicationStatus.Rejected]: 'red',
  [GigApplicationStatus.Withdrawn]: 'default',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function HunterApplications() {
  const [applications, setApplications] = useState<MyGigApplication[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    gigService
      .getMyApplications()
      .then(response => {
        if (!cancelled) setApplications(response.data)
      })
      .catch(() => {
        if (!cancelled) message.error('Failed to load your applications')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const columns: TableProps<MyGigApplication>['columns'] = [
    {
      title: 'Gig',
      dataIndex: ['gig', 'title'],
      key: 'gig',
      render: (_, application) => (
        <div className="min-w-64">
          <div className="font-semibold text-slate-900">
            <Link
              to={`/hunter/applications/${application.id}`}
              className="hover:text-indigo-700"
            >
              {application.gig.title}
            </Link>
          </div>
          <div className="mt-1 text-sm text-slate-500 line-clamp-2">
            {application.gig.description}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Tag color="geekblue" className="!m-0">
              {application.gig.categoryName}
            </Tag>
            <Tag className="!m-0">{application.gig.subcategoryName}</Tag>
          </div>
        </div>
      ),
    },
    {
      title: 'Location',
      dataIndex: ['gig', 'location'],
      key: 'location',
      responsive: ['md'],
      render: location => (
        <span className="inline-flex items-center gap-2 text-slate-600">
          <FontAwesomeIcon icon={faLocationDot} className="text-slate-400" />
          {location}
        </span>
      ),
    },
    {
      title: 'Rate',
      dataIndex: ['gig', 'hourlyRate'],
      key: 'rate',
      render: (_amount, record) => (
        <span className="font-semibold text-indigo-700">
          {formatGigRate(record.gig)}
        </span>
      ),
    },
    {
      title: 'Due',
      dataIndex: ['gig', 'deadline'],
      key: 'deadline',
      responsive: ['lg'],
      render: (deadline: string | null) => (
        <span className="inline-flex items-center gap-2 text-slate-600">
          <FontAwesomeIcon icon={faCalendarCheck} className="text-slate-400" />
          {deadline ? formatDate(deadline) : 'No deadline'}
        </span>
      ),
    },
    {
      title: 'Applied',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: createdAt => formatDate(createdAt),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: MyGigApplication['status']) => (
        <Tag color={statusColor[status]}>{status}</Tag>
      ),
    },
    {
      title: 'CV',
      dataIndex: 'cvFileName',
      key: 'cvFileName',
      responsive: ['md'],
      render: cvFileName =>
        cvFileName ? (
          <span className="inline-flex items-center gap-2 text-slate-600">
            <FontAwesomeIcon icon={faFileLines} className="text-slate-400" />
            {cvFileName}
          </span>
        ) : (
          <span className="text-slate-400">No CV</span>
        ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, application) => (
        <Link to={`/hunter/applications/${application.id}`}>
          <Button>View</Button>
        </Link>
      ),
    },
  ]

  return (
    <div className="p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold text-slate-900">My applications</h1>
        <p className="text-slate-500">
          Track every gig you applied to from one place.
        </p>
      </div>

      <div className="mt-6 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spin />
          </div>
        ) : applications.length === 0 ? (
          <div className="py-16">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="You haven't applied to any gigs yet"
            >
              <Link to="/hunter/gigs">
                <Button type="primary" icon={<FontAwesomeIcon icon={faBriefcase} />}>
                  Browse gigs
                </Button>
              </Link>
            </Empty>
          </div>
        ) : (
          <DataTable<MyGigApplication>
            minWidth={920}
            rowKey="id"
            columns={columns}
            dataSource={applications}
            pagination={{ pageSize: 8, showSizeChanger: false }}
          />
        )}
      </div>
    </div>
  )
}