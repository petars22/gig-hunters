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
} from 'antd'
import type { Dayjs } from 'dayjs'
import { Link, useParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowLeft,
  faBriefcase,
  faCalendarCheck,
  faCheck,
  faClock,
  faEllipsisVertical,
  faEnvelope,
  faFileLines,
  faLocationDot,
  faMoneyBill,
  faUser,
  faUserSlash,
  faMagnifyingGlass,
} from '@fortawesome/free-solid-svg-icons'

import {
  GigApplicationStatus,
  GigStatus,
  gigService,
  formatGigRate,
  type Gig,
  type ReceivedGigApplication,
} from '@/services/gigService'

const gigStatusColor: Record<Gig['status'], string> = {
  [GigStatus.Open]: 'green',
  [GigStatus.Assigned]: 'blue',
  [GigStatus.InProgress]: 'purple',
  [GigStatus.Completed]: 'default',
  [GigStatus.Cancelled]: 'red',
}

const applicationStatusColor: Record<ReceivedGigApplication['status'], string> = {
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

export default function ProviderGigDetail() {
  const { gigId } = useParams()
  const [gig, setGig] = useState<Gig | null>(null)
  const [applications, setApplications] = useState<ReceivedGigApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const [reviewingId, setReviewingId] = useState<string | null>(null)
  const [hiringId, setHiringId] = useState<string | null>(null)
  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [meetingTarget, setMeetingTarget] = useState<ReceivedGigApplication | null>(null)
  const [meetingDate, setMeetingDate] = useState<Dayjs | null>(null)
  const [meetingMessage, setMeetingMessage] = useState('')
  const [scheduling, setScheduling] = useState(false)

  useEffect(() => {
    if (!gigId) return
    let cancelled = false
    setLoading(true)

    Promise.all([
      gigService.getById(gigId),
      gigService.getGigApplications(gigId),
    ])
      .then(([gigRes, appsRes]) => {
        if (cancelled) return
        setGig(gigRes.data)
        setApplications(appsRes.data)
      })
      .catch(() => {
        if (!cancelled) setNotFound(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [gigId])

  const updateApplication = (updated: ReceivedGigApplication) => {
    setApplications(prev =>
      prev.map(item => (item.id === updated.id ? updated : item)),
    )
    setGig(prev => (prev && prev.id === updated.gig.id ? updated.gig : prev))
  }

  const reviewApplication = async (application: ReceivedGigApplication) => {
    try {
      setReviewingId(application.id)
      const { data } = await gigService.reviewApplication(application.id)
      updateApplication(data)
      message.success(`${data.hunter.username}'s proposal is under review`)
    } catch {
      message.error('Failed to mark proposal under review')
    } finally {
      setReviewingId(null)
    }
  }

  const hireApplication = async (application: ReceivedGigApplication) => {
    try {
      setHiringId(application.id)
      const { data } = await gigService.hireApplication(application.id)
      updateApplication(data)
      message.success(`${data.hunter.username} hired for ${data.gig.title}`)
    } catch {
      message.error('Failed to hire hunter')
    } finally {
      setHiringId(null)
    }
  }

  const rejectApplication = async (application: ReceivedGigApplication) => {
    try {
      setRejectingId(application.id)
      const { data } = await gigService.rejectApplication(application.id)
      updateApplication(data)
      message.success(`${data.hunter.username}'s proposal rejected`)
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
      const { data } = await gigService.scheduleMeeting(meetingTarget.id, {
        scheduledAt: meetingDate.toDate().toISOString(),
        message: meetingMessage.trim() || null,
      })
      updateApplication(data)
      setMeetingTarget(null)
      message.success('Meeting scheduled')
    } catch {
      message.error('Failed to schedule meeting')
    } finally {
      setScheduling(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spin />
      </div>
    )
  }

  if (notFound || !gig) {
    return (
      <div className="p-6">
        <Link
          to="/provider/gigs"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-700"
        >
          <FontAwesomeIcon icon={faArrowLeft} />
          Back to my gigs
        </Link>
        <div className="mt-4 bg-white border border-slate-200 rounded-xl py-16">
          <Empty description="Gig not found" />
        </div>
      </div>
    )
  }

  const pendingCount = applications.filter(
    a => a.status === GigApplicationStatus.Pending,
  ).length

  return (
    <div className="p-6">
      <Link
        to="/provider/gigs"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-700"
      >
        <FontAwesomeIcon icon={faArrowLeft} />
        Back to my gigs
      </Link>

      {/* Gig summary */}
      <div className="mt-4 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-bold text-slate-900">{gig.title}</h1>
              <Tag color={gigStatusColor[gig.status]}>{gig.status}</Tag>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Tag color="geekblue" className="!m-0">
                {gig.categoryName}
              </Tag>
              <Tag className="!m-0">{gig.subcategoryName}</Tag>
            </div>
          </div>
          <span className="text-lg font-semibold text-indigo-700 whitespace-nowrap">
            {formatGigRate(gig)}
          </span>
        </div>

        <p className="mt-4 whitespace-pre-line text-slate-600">
          {gig.description}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-sm text-slate-600 sm:grid-cols-2 lg:grid-cols-4">
          <span className="inline-flex items-center gap-2">
            <FontAwesomeIcon icon={faLocationDot} className="text-slate-400" />
            {gig.location}
          </span>
          {gig.deadline && (
            <span className="inline-flex items-center gap-2">
              <FontAwesomeIcon icon={faClock} className="text-slate-400" />
              Due {formatDate(gig.deadline)}
            </span>
          )}
          <span className="inline-flex items-center gap-2">
            <FontAwesomeIcon icon={faMoneyBill} className="text-slate-400" />
            {formatGigRate(gig)}
          </span>
          <span className="inline-flex items-center gap-2">
            <FontAwesomeIcon icon={faBriefcase} className="text-slate-400" />
            Posted {formatDate(gig.createdAt)}
          </span>
        </div>
      </div>

      {/* Applicants */}
      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">
          Applicants
          <span className="ml-2 text-base font-normal text-slate-500">
            ({applications.length})
          </span>
        </h2>
        {pendingCount > 0 && (
          <Tag color="gold">{pendingCount} pending review</Tag>
        )}
      </div>

      {applications.length === 0 ? (
        <div className="mt-4 bg-white border border-slate-200 rounded-xl py-16">
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No one has applied to this gig yet"
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {applications.map(application => {
            const canReview =
              application.status === GigApplicationStatus.Pending &&
              gig.status === GigStatus.Open
            const canHire =
              application.status === GigApplicationStatus.UnderReview &&
              gig.status === GigStatus.Open &&
              application.meetings.some(m => m.status === 'Accepted')
            const canSchedule =
              (application.status === GigApplicationStatus.Pending ||
                application.status === GigApplicationStatus.UnderReview) &&
              gig.status === GigStatus.Open
            const canReject =
              application.status !== GigApplicationStatus.Accepted &&
              application.status !== GigApplicationStatus.Rejected
            const alreadyHired =
              application.status === GigApplicationStatus.Accepted
            const busy =
              reviewingId === application.id ||
              hiringId === application.id ||
              rejectingId === application.id
            const meeting = application.meetings[0]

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
              <article
                key={application.id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      to={`/profiles/${application.hunter.id}`}
                      className="flex items-center gap-2 font-semibold text-slate-900 hover:text-indigo-700"
                    >
                      <FontAwesomeIcon icon={faUser} className="text-slate-400" />
                      {application.hunter.username}
                    </Link>
                    <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                      <FontAwesomeIcon
                        icon={faEnvelope}
                        className="text-slate-400"
                      />
                      {application.hunter.email}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Tag
                      color={applicationStatusColor[application.status]}
                      className="!m-0"
                    >
                      {application.status}
                    </Tag>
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
                  </div>
                </div>

                <Tooltip title={application.message}>
                  <p className="text-sm text-slate-600 line-clamp-4">
                    {application.message}
                  </p>
                </Tooltip>

                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <FontAwesomeIcon
                      icon={faClock}
                      className="text-slate-400"
                    />
                    Applied {formatDate(application.createdAt)}
                  </span>
                  {application.cvFileName ? (
                    <span className="inline-flex items-center gap-1.5">
                      <FontAwesomeIcon
                        icon={faFileLines}
                        className="text-slate-400"
                      />
                      {application.cvFileName}
                    </span>
                  ) : (
                    <span className="text-slate-400">No CV</span>
                  )}
                  {meeting && (
                    <span className="inline-flex items-center gap-1.5">
                      <FontAwesomeIcon
                        icon={faCalendarCheck}
                        className="text-slate-400"
                      />
                      Meeting {formatDateTime(meeting.scheduledAt)}
                      <Tag className="!m-0 ml-1">{meeting.status}</Tag>
                    </span>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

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
            <label className="text-sm font-medium text-slate-700">Message</label>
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
