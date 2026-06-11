import { useEffect, useState } from 'react'
import { Button, Empty, Spin, Tag, message } from 'antd'
import { Link, useParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowLeft,
  faCalendarCheck,
  faCheck,
  faClock,
  faLocationDot,
} from '@fortawesome/free-solid-svg-icons'

import {
  GigApplicationStatus,
  GigMeetingStatus,
  gigService,
  formatGigRate,
  type GigMeeting,
  type MyGigApplication,
} from '@/services/gigService'

const applicationStatusColor: Record<MyGigApplication['status'], string> = {
  [GigApplicationStatus.Pending]: 'gold',
  [GigApplicationStatus.UnderReview]: 'blue',
  [GigApplicationStatus.Accepted]: 'green',
  [GigApplicationStatus.Rejected]: 'red',
  [GigApplicationStatus.Withdrawn]: 'default',
}

const meetingStatusColor: Record<GigMeeting['status'], string> = {
  [GigMeetingStatus.Pending]: 'gold',
  [GigMeetingStatus.Accepted]: 'green',
  [GigMeetingStatus.Declined]: 'red',
  [GigMeetingStatus.Cancelled]: 'default',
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

export default function HunterApplicationDetail() {
  const { applicationId } = useParams()
  const [application, setApplication] = useState<MyGigApplication | null>(null)
  const [loading, setLoading] = useState(true)
  const [acceptingId, setAcceptingId] = useState<string | null>(null)

  useEffect(() => {
    if (!applicationId) return
    let cancelled = false

    gigService
      .getMyApplication(applicationId)
      .then(response => {
        if (!cancelled) setApplication(response.data)
      })
      .catch(() => {
        if (!cancelled) message.error('Failed to load application')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [applicationId])

  const acceptMeeting = async (meeting: GigMeeting) => {
    if (!application) return
    try {
      setAcceptingId(meeting.id)
      const { data: updated } = await gigService.acceptMeeting(application.id, meeting.id)
      setApplication(updated)
      message.success('Meeting accepted')
    } catch {
      message.error('Failed to accept meeting')
    } finally {
      setAcceptingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spin />
      </div>
    )
  }

  if (!application) {
    return (
      <div className="p-6">
        <div className="bg-white border border-slate-200 rounded-xl py-16">
          <Empty description="Application not found" />
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <Link to="/hunter/applications" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-700">
        <FontAwesomeIcon icon={faArrowLeft} />
        Back to my applications
      </Link>

      <div className="mt-4 flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-3xl font-bold text-slate-900">
            {application.gig.title}
          </h1>
          <Tag color={applicationStatusColor[application.status]}>
            {application.status}
          </Tag>
        </div>
        <p className="text-slate-500">Application and meeting details.</p>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_420px]">
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <div className="flex flex-wrap gap-2">
            <Tag color="geekblue">{application.gig.categoryName}</Tag>
            <Tag>{application.gig.subcategoryName}</Tag>
          </div>

          <p className="mt-4 text-slate-700 leading-7">
            {application.gig.description}
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-3 text-sm">
            <div className="flex items-center gap-2 text-slate-600">
              <FontAwesomeIcon icon={faLocationDot} className="text-slate-400" />
              {application.gig.location}
            </div>
            {application.gig.deadline && (
              <div className="flex items-center gap-2 text-slate-600">
                <FontAwesomeIcon icon={faCalendarCheck} className="text-slate-400" />
                Due {formatDate(application.gig.deadline)}
              </div>
            )}
            <div className="font-semibold text-indigo-700">
              {formatGigRate(application.gig)}
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <h2 className="font-semibold text-slate-900">Your message</h2>
            <p className="mt-2 text-slate-600 whitespace-pre-line">
              {application.message}
            </p>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold text-slate-900">Meetings</h2>
          <div className="mt-4 space-y-3">
            {application.meetings.length === 0 ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No meetings scheduled yet"
              />
            ) : (
              application.meetings.map(meeting => (
                <article key={meeting.id} className="border border-slate-200 rounded-xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 font-semibold text-slate-900">
                        <FontAwesomeIcon icon={faClock} className="text-slate-400" />
                        {formatDateTime(meeting.scheduledAt)}
                      </div>
                      {meeting.message && (
                        <p className="mt-2 text-sm text-slate-600 whitespace-pre-line">
                          {meeting.message}
                        </p>
                      )}
                    </div>
                    <Tag color={meetingStatusColor[meeting.status]}>
                      {meeting.status}
                    </Tag>
                  </div>
                  {meeting.status === GigMeetingStatus.Pending && (
                    <Button
                      type="primary"
                      icon={<FontAwesomeIcon icon={faCheck} />}
                      loading={acceptingId === meeting.id}
                      onClick={() => acceptMeeting(meeting)}
                      className="mt-4"
                    >
                      Accept meeting
                    </Button>
                  )}
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  )
}