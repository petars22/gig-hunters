import { useEffect, useMemo, useState } from 'react'
import { Button, Empty, Spin, Tag, message } from 'antd'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowRight,
  faBriefcase,
  faCalendarCheck,
  faCheck,
  faClipboardList,
  faClock,
  faLocationDot,
  faPaperPlane,
  faUser,
} from '@fortawesome/free-solid-svg-icons'

import {
  GigApplicationStatus,
  GigMeetingStatus,
  GigStatus,
  gigService,
  formatGigRate,
  type Gig,
  type GigMeeting,
  type MyGigApplication,
} from '@/services/gigService'
import { profileService, type MyProfile } from '@/services/profileService'

const applicationStatusColor: Record<MyGigApplication['status'], string> = {
  [GigApplicationStatus.Pending]: 'gold',
  [GigApplicationStatus.UnderReview]: 'blue',
  [GigApplicationStatus.Accepted]: 'green',
  [GigApplicationStatus.Rejected]: 'red',
  [GigApplicationStatus.Withdrawn]: 'default',
}

type PendingMeeting = {
  meeting: GigMeeting
  application: MyGigApplication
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

function splitSkills(skills: string) {
  return skills
    .split(',')
    .map(skill => skill.trim().toLowerCase())
    .filter(Boolean)
}

function getRecommendationScore(gig: Gig, profile: MyProfile | null) {
  const hunterProfile = profile?.hunterProfile
  if (!hunterProfile) return 0

  let score = 0
  const selectedSubcategoryIds = new Set(
    hunterProfile.subcategories.map(subcategory => subcategory.id),
  )
  const selectedCategoryNames = new Set(
    hunterProfile.subcategories.map(subcategory => subcategory.categoryName),
  )

  if (selectedSubcategoryIds.has(gig.subcategoryId)) score += 100
  if (selectedCategoryNames.has(gig.categoryName)) score += 25

  const searchable = [
    gig.title,
    gig.description,
    gig.categoryName,
    gig.subcategoryName,
  ].join(' ').toLowerCase()

  for (const skill of splitSkills(hunterProfile.skills)) {
    if (searchable.includes(skill)) score += 10
  }

  return score
}

export default function HunterDashboard() {
  const [openGigs, setOpenGigs] = useState<Gig[]>([])
  const [availableGigCount, setAvailableGigCount] = useState(0)
  const [applications, setApplications] = useState<MyGigApplication[]>([])
  const [profile, setProfile] = useState<MyProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    Promise.all([
      gigService.getAll({
        page: 1,
        pageSize: 100,
        status: GigStatus.Open,
        sortBy: 'createdAt',
        sortDescending: true,
      }),
      gigService.getMyApplications(),
      profileService.getMe(),
    ])
      .then(([gigsResponse, applicationsResponse, profileResponse]) => {
        if (cancelled) return
        setOpenGigs(gigsResponse.data.items)
        setAvailableGigCount(gigsResponse.data.totalCount)
        setApplications(applicationsResponse.data)
        setProfile(profileResponse.data)
      })
      .catch(() => {
        if (!cancelled) message.error('Failed to load dashboard')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const recommendedGigs = useMemo(() =>
    [...openGigs]
      .map(gig => ({ gig, score: getRecommendationScore(gig, profile) }))
      .filter(item => item.score > 0)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score
        return new Date(b.gig.createdAt).getTime() - new Date(a.gig.createdAt).getTime()
      })
      .slice(0, 6),
    [openGigs, profile],
  )

  const statusCounts = useMemo(() => ({
    [GigApplicationStatus.Pending]: applications.filter(
      application => application.status === GigApplicationStatus.Pending,
    ).length,
    [GigApplicationStatus.UnderReview]: applications.filter(
      application => application.status === GigApplicationStatus.UnderReview,
    ).length,
    [GigApplicationStatus.Accepted]: applications.filter(
      application => application.status === GigApplicationStatus.Accepted,
    ).length,
    [GigApplicationStatus.Rejected]: applications.filter(
      application => application.status === GigApplicationStatus.Rejected,
    ).length,
    [GigApplicationStatus.Withdrawn]: applications.filter(
      application => application.status === GigApplicationStatus.Withdrawn,
    ).length,
  }), [applications])

  const pendingMeetings = useMemo<PendingMeeting[]>(() =>
    applications
      .flatMap(application =>
        application.meetings
          .filter(meeting => meeting.status === GigMeetingStatus.Pending)
          .map(meeting => ({ meeting, application })),
      )
      .sort(
        (a, b) =>
          new Date(a.meeting.scheduledAt).getTime() -
          new Date(b.meeting.scheduledAt).getTime(),
      ),
    [applications],
  )

  const recentApplications = useMemo(() =>
    [...applications]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5),
    [applications],
  )

  const activeContracts = applications.filter(
    application => application.status === GigApplicationStatus.Accepted,
  ).length

  const stats = [
    {
      label: 'Available gigs',
      value: availableGigCount,
      icon: faBriefcase,
      tone: 'text-indigo-700 bg-indigo-50',
    },
    {
      label: 'Applications sent',
      value: applications.length,
      icon: faPaperPlane,
      tone: 'text-sky-700 bg-sky-50',
    },
    {
      label: 'Under review',
      value: statusCounts[GigApplicationStatus.UnderReview],
      icon: faClipboardList,
      tone: 'text-amber-700 bg-amber-50',
    },
    {
      label: 'Pending meetings',
      value: pendingMeetings.length,
      icon: faCalendarCheck,
      tone: 'text-emerald-700 bg-emerald-50',
    },
  ]

  return (
    <div className="p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Hunter Dashboard</h1>
          <p className="mt-1 text-slate-500">
            Track applications, meetings, and gigs matching your skills.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/hunter/gigs">
            <Button type="primary" icon={<FontAwesomeIcon icon={faBriefcase} />}>
              Browse gigs
            </Button>
          </Link>
          <Link to="/hunter/applications">
            <Button icon={<FontAwesomeIcon icon={faPaperPlane} />}>
              My applications
            </Button>
          </Link>
          <Link to="/hunter/profile">
            <Button icon={<FontAwesomeIcon icon={faUser} />}>
              Profile
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Spin />
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(stat => (
              <section
                key={stat.label}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                  <span className={`grid h-10 w-10 place-items-center rounded-lg ${stat.tone}`}>
                    <FontAwesomeIcon icon={stat.icon} />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold text-slate-900">{stat.value}</p>
              </section>
            ))}
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_380px]">
            <div className="space-y-6">
              <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">Recommended gigs</h2>
                    <p className="text-sm text-slate-500">
                      Open gigs matched to your skills and selected subcategories.
                    </p>
                  </div>
                  <Link to="/hunter/gigs" className="text-sm font-medium text-indigo-700 hover:text-indigo-900">
                    View all
                  </Link>
                </div>

                {recommendedGigs.length === 0 ? (
                  <div className="py-12">
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description="No gigs match your profile skills yet"
                    >
                      <Link to="/hunter/profile">
                        <Button>Update profile skills</Button>
                      </Link>
                    </Empty>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {recommendedGigs.map(({ gig }) => (
                      <article key={gig.id} className="px-5 py-4 hover:bg-slate-50 transition">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                to={`/hunter/gigs/${gig.id}`}
                                className="font-semibold text-slate-900 hover:text-indigo-700"
                              >
                                {gig.title}
                              </Link>
                              <Tag color="green">Skill match</Tag>
                            </div>
                            <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                              {gig.description}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              <Tag color="geekblue" className="!m-0">
                                {gig.categoryName}
                              </Tag>
                              <Tag className="!m-0">{gig.subcategoryName}</Tag>
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-col gap-2 text-sm text-slate-500 lg:items-end">
                            <span className="font-semibold text-indigo-700">
                              {formatGigRate(gig)}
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
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">Recent applications</h2>
                    <p className="text-sm text-slate-500">Latest proposals you sent.</p>
                  </div>
                  <Link to="/hunter/applications" className="text-sm font-medium text-indigo-700 hover:text-indigo-900">
                    View all
                  </Link>
                </div>

                {recentApplications.length === 0 ? (
                  <div className="py-12">
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description="You haven't applied to any gigs yet"
                    >
                      <Link to="/hunter/gigs">
                        <Button type="primary">Browse gigs</Button>
                      </Link>
                    </Empty>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {recentApplications.map(application => (
                      <article key={application.id} className="px-5 py-4 hover:bg-slate-50 transition">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0">
                            <Link
                              to={`/hunter/applications/${application.id}`}
                              className="font-semibold text-slate-900 hover:text-indigo-700"
                            >
                              {application.gig.title}
                            </Link>
                            <p className="mt-1 text-sm text-slate-500">
                              Applied {formatDate(application.createdAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Tag color={applicationStatusColor[application.status]}>
                              {application.status}
                            </Tag>
                            <Link to={`/hunter/applications/${application.id}`}>
                              <Button size="small" icon={<FontAwesomeIcon icon={faArrowRight} />}>
                                View
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <aside className="space-y-6">
              <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
                <h2 className="text-lg font-semibold text-slate-900">Pending meetings</h2>
                <p className="mt-1 text-sm text-slate-500">Meetings waiting for your response.</p>

                <div className="mt-4 space-y-3">
                  {pendingMeetings.length === 0 ? (
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description="No pending meetings"
                    />
                  ) : (
                    pendingMeetings.slice(0, 4).map(({ meeting, application }) => (
                      <Link
                        key={meeting.id}
                        to={`/hunter/applications/${application.id}`}
                        className="block rounded-lg border border-slate-200 p-4 hover:border-indigo-300 hover:bg-indigo-50/30 transition"
                      >
                        <div className="font-semibold text-slate-900 line-clamp-1">
                          {application.gig.title}
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                          <FontAwesomeIcon icon={faCalendarCheck} className="text-slate-400" />
                          {formatDateTime(meeting.scheduledAt)}
                        </div>
                        <div className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-emerald-700">
                          <FontAwesomeIcon icon={faCheck} />
                          Accept or review meeting
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </section>

              <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
                <h2 className="text-lg font-semibold text-slate-900">Application pipeline</h2>
                <p className="mt-1 text-sm text-slate-500">Where your proposals stand.</p>

                <div className="mt-4 space-y-3">
                  {Object.values(GigApplicationStatus).map(status => (
                    <div key={status} className="flex items-center justify-between gap-3">
                      <Tag color={applicationStatusColor[status]} className="!m-0">
                        {status}
                      </Tag>
                      <span className="font-semibold text-slate-900">
                        {statusCounts[status]}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
                <h2 className="text-lg font-semibold text-slate-900">Current work</h2>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <span className="text-sm text-slate-500">Accepted applications</span>
                  <span className="text-2xl font-bold text-slate-900">{activeContracts}</span>
                </div>
              </section>
            </aside>
          </div>
        </>
      )}
    </div>
  )
}
