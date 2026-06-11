import { useEffect, useState } from 'react'
import {
  Button,
  DatePicker,
  Dropdown,
  Empty,
  Input,
  Modal,
  Spin,
  Tag,
  Tooltip,
  message,
  type MenuProps,
  type TableProps,
} from 'antd'
import type { Dayjs } from 'dayjs'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBriefcase,
  faCalendarCheck,
  faCheck,
  faEnvelope,
  faFileLines,
  faLocationDot,
  faMagnifyingGlass,
  faEllipsisVertical,
  faUserSlash,
  faUser,
} from '@fortawesome/free-solid-svg-icons'

import {
  GigApplicationStatus,
  GigStatus,
  gigService,
  formatGigRate,
  type ReceivedGigApplication,
} from '@/services/gigService'
import DataTable from '@/components/ui/DataTable'

const statusColor: Record<ReceivedGigApplication['status'], string> = {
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

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function ProviderProposals() {
  const [applications, setApplications] = useState<ReceivedGigApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [reviewingId, setReviewingId] = useState<string | null>(null)
  const [hiringId, setHiringId] = useState<string | null>(null)
  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [meetingTarget, setMeetingTarget] = useState<ReceivedGigApplication | null>(null)
  const [meetingDate, setMeetingDate] = useState<Dayjs | null>(null)
  const [meetingMessage, setMeetingMessage] = useState('')
  const [scheduling, setScheduling] = useState(false)

  useEffect(() => {
    let cancelled = false

    gigService
      .getReceivedApplications()
      .then(response => {
        if (!cancelled) setApplications(response.data)
      })
      .catch(() => {
        if (!cancelled) message.error('Failed to load proposals')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const reviewApplication = async (application: ReceivedGigApplication) => {
    try {
      setReviewingId(application.id)
      const { data: reviewed } = await gigService.reviewApplication(application.id)
      setApplications(prev =>
        prev.map(item => (item.id === reviewed.id ? reviewed : item)),
      )
      message.success(`${reviewed.hunter.username}'s proposal is under review`)
    } catch {
      message.error('Failed to mark proposal under review')
    } finally {
      setReviewingId(null)
    }
  }

  const hireApplication = async (application: ReceivedGigApplication) => {
    try {
      setHiringId(application.id)
      const { data: hired } = await gigService.hireApplication(application.id)
      setApplications(prev =>
        prev.map(item =>
          item.id === hired.id
            ? hired
            : item.gig.id === hired.gig.id
              ? { ...item, gig: hired.gig }
              : item,
        ),
      )
      message.success(`${hired.hunter.username} hired for ${hired.gig.title}`)
    } catch {
      message.error('Failed to hire hunter')
    } finally {
      setHiringId(null)
    }
  }

  const rejectApplication = async (application: ReceivedGigApplication) => {
    try {
      setRejectingId(application.id)
      const { data: rejected } = await gigService.rejectApplication(application.id)
      setApplications(prev =>
        prev.map(item => (item.id === rejected.id ? rejected : item)),
      )
      message.success(`${rejected.hunter.username}'s proposal rejected`)
    } catch {
      message.error('Failed to reject proposal')
    } finally {
      setRejectingId(null)
    }
  }

  const openMeetingModal = (application: ReceivedGigApplication) => {
    setMeetingTarget(application)
    setMeetingDate(null)
    setMeetingMessage('')
  }

  const scheduleMeeting = async () => {
    if (!meetingTarget) return
    if (!meetingDate) {
      message.error('Pick a meeting date and time')
      return
    }

    try {
      setScheduling(true)
      const { data: updated } = await gigService.scheduleMeeting(meetingTarget.id, {
        scheduledAt: meetingDate.toDate().toISOString(),
        message: meetingMessage.trim() || null,
      })
      setApplications(prev =>
        prev.map(item => (item.id === updated.id ? updated : item)),
      )
      setMeetingTarget(null)
      message.success('Meeting scheduled')
    } catch {
      message.error('Failed to schedule meeting')
    } finally {
      setScheduling(false)
    }
  }

  const columns: TableProps<ReceivedGigApplication>['columns'] = [
    {
      title: 'Hunter',
      dataIndex: ['hunter', 'username'],
      key: 'hunter',
      render: (_, application) => (
        <div className="min-w-48">
          <Link
            to={`/profiles/${application.hunter.id}`}
            className="flex items-center gap-2 font-semibold text-slate-900 hover:text-indigo-700"
          >
            <FontAwesomeIcon icon={faUser} className="text-slate-400" />
            {application.hunter.username}
          </Link>
          <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
            <FontAwesomeIcon icon={faEnvelope} className="text-slate-400" />
            {application.hunter.email}
          </div>
        </div>
      ),
    },
    {
      title: 'Gig',
      dataIndex: ['gig', 'title'],
      key: 'gig',
      render: (_, application) => (
        <div className="min-w-64">
          <div className="font-semibold text-slate-900">
            {application.gig.title}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Tag color="geekblue" className="!m-0">
              {application.gig.categoryName}
            </Tag>
            <Tag className="!m-0">{application.gig.subcategoryName}</Tag>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <FontAwesomeIcon icon={faLocationDot} className="text-slate-400" />
              {application.gig.location}
            </span>
            {application.gig.deadline && (
              <span className="inline-flex items-center gap-1.5">
                <FontAwesomeIcon icon={faCalendarCheck} className="text-slate-400" />
                Due {formatDate(application.gig.deadline)}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      title: 'Message',
      dataIndex: 'message',
      key: 'message',
      render: messageText => (
        <Tooltip title={messageText}>
          <p className="max-w-80 text-sm text-slate-600 line-clamp-3">
            {messageText}
          </p>
        </Tooltip>
      ),
    },
    {
      title: 'Rate',
      dataIndex: ['gig', 'hourlyRate'],
      key: 'rate',
      responsive: ['lg'],
      render: (_amount, record) => (
        <span className="font-semibold text-indigo-700">
          {formatGigRate(record.gig)}
        </span>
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
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: ReceivedGigApplication['status']) => (
        <Tag color={statusColor[status]}>{status}</Tag>
      ),
    },
    {
      title: 'Received',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: createdAt => formatDate(createdAt),
    },
    {
      title: 'Latest meeting',
      key: 'meeting',
      responsive: ['lg'],
      render: (_, application) => {
        const meeting = application.meetings[0]
        if (!meeting) return <span className="text-slate-400">None</span>
        return (
          <div className="text-sm">
            <div className="font-medium text-slate-700">
              {formatDateTime(meeting.scheduledAt)}
            </div>
            <Tag className="!m-0 mt-1">{meeting.status}</Tag>
          </div>
        )
      },
    },
    {
      title: '',
      key: 'action',
      width: 72,
      render: (_, application) => {
        const canReview =
          application.status === GigApplicationStatus.Pending &&
          application.gig.status === GigStatus.Open
        const canHire =
          application.status === GigApplicationStatus.UnderReview &&
          application.gig.status === GigStatus.Open &&
          application.meetings.some(meeting => meeting.status === 'Accepted')
        const canSchedule =
          (application.status === GigApplicationStatus.Pending ||
            application.status === GigApplicationStatus.UnderReview) &&
          application.gig.status === GigStatus.Open
        const canReject =
          application.status !== GigApplicationStatus.Accepted &&
          application.status !== GigApplicationStatus.Rejected
        const alreadyHired = application.status === GigApplicationStatus.Accepted
        const busy =
          reviewingId === application.id ||
          hiringId === application.id ||
          rejectingId === application.id

        const items: MenuProps['items'] = [
          {
            key: 'review',
            label: 'Mark under review',
            icon: <FontAwesomeIcon icon={faMagnifyingGlass} />,
            disabled: !canReview,
          },
          {
            key: 'meeting',
            label: 'Schedule meeting',
            icon: <FontAwesomeIcon icon={faCalendarCheck} />,
            disabled: !canSchedule,
          },
          {
            key: 'hire',
            label: alreadyHired ? 'Hired' : 'Hire',
            icon: <FontAwesomeIcon icon={faCheck} />,
            disabled: !canHire,
          },
          { type: 'divider' },
          {
            key: 'reject',
            label: 'Reject',
            icon: <FontAwesomeIcon icon={faUserSlash} />,
            danger: true,
            disabled: !canReject,
          },
        ]

        const onAction: MenuProps['onClick'] = ({ key }) => {
          if (key === 'review') reviewApplication(application)
          if (key === 'meeting') openMeetingModal(application)
          if (key === 'hire') hireApplication(application)
          if (key === 'reject') {
            Modal.confirm({
              title: 'Reject this proposal?',
              okText: 'Reject',
              okButtonProps: { danger: true },
              onOk: () => rejectApplication(application),
            })
          }
        }

        return (
          <Dropdown
            trigger={['click']}
            menu={{ items, onClick: onAction }}
            placement="bottomRight"
          >
            <Button
              type="text"
              loading={busy}
              title="Proposal actions"
              icon={<FontAwesomeIcon icon={faEllipsisVertical} />}
            />
          </Dropdown>
        )
      },
    },
  ]

  return (
    <div className="p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold text-slate-900">Proposals received</h1>
        <p className="text-slate-500">
          Review applications submitted to your posted gigs.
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
              description="No proposals received yet"
            >
              <Link to="/provider/gigs">
                <Button type="primary" icon={<FontAwesomeIcon icon={faBriefcase} />}>
                  View my gigs
                </Button>
              </Link>
            </Empty>
          </div>
        ) : (
          <DataTable<ReceivedGigApplication>
            minWidth={1120}
            rowKey="id"
            columns={columns}
            dataSource={applications}
            pagination={{ pageSize: 8, showSizeChanger: false }}
          />
        )}
      </div>

      <Modal
        title="Schedule meeting"
        open={meetingTarget !== null}
        onCancel={() => setMeetingTarget(null)}
        onOk={scheduleMeeting}
        confirmLoading={scheduling}
        okText="Send meeting"
      >
        <div className="space-y-4 pt-2">
          <div>
            <label className="text-sm font-medium text-slate-700">
              Date and time
            </label>
            <DatePicker
              showTime={{ format: 'HH:mm' }}
              format="MMM D, YYYY HH:mm"
              value={meetingDate}
              onChange={value => setMeetingDate(value)}
              className="mt-1 w-full"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">
              Message
            </label>
            <Input.TextArea
              rows={4}
              maxLength={1000}
              showCount
              value={meetingMessage}
              onChange={event => setMeetingMessage(event.target.value)}
              placeholder="Add meeting details, agenda, or call link"
              className="mt-1"
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}