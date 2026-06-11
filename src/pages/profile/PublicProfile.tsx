import { useEffect, useMemo, useState } from 'react'
import { Empty, Spin, Tag, message } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowLeft,
  faBriefcase,
  faBuilding,
  faEnvelope,
  faGlobe,
  faIdBadge,
  faLayerGroup,
  faUser,
} from '@fortawesome/free-solid-svg-icons'

import { profileService, type PublicProfile } from '@/services/profileService'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function splitSkills(skills: string) {
  return skills
    .split(',')
    .map(skill => skill.trim())
    .filter(Boolean)
}

export default function PublicProfile() {
  const { userId } = useParams()
  const navigate = useNavigate()
  const [profile, setProfile] = useState<PublicProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    setLoading(true)

    profileService
      .getPublic(userId)
      .then(response => {
        if (!cancelled) setProfile(response.data)
      })
      .catch(() => {
        if (!cancelled) message.error('Failed to load profile')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  const skills = useMemo(
    () => splitSkills(profile?.hunterProfile?.skills ?? ''),
    [profile?.hunterProfile?.skills],
  )

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spin />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="p-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-700"
        >
          <FontAwesomeIcon icon={faArrowLeft} />
          Back
        </button>
        <div className="mt-4 bg-white border border-slate-200 rounded-xl py-16">
          <Empty description="Profile could not be loaded" />
        </div>
      </div>
    )
  }

  const { hunterProfile, providerProfile } = profile

  return (
    <div className="p-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-700"
      >
        <FontAwesomeIcon icon={faArrowLeft} />
        Back
      </button>

      <div className="mt-4 grid gap-6 xl:grid-cols-[360px_1fr]">
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center text-2xl">
              <FontAwesomeIcon icon={faUser} />
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-semibold text-slate-900 truncate">
                {profile.username}
              </h2>
              <Tag color={profile.role === 'Hunter' ? 'geekblue' : 'purple'}>
                {profile.role}
              </Tag>
            </div>
          </div>

          <div className="mt-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <FontAwesomeIcon icon={faEnvelope} className="mt-1 text-slate-400" />
              <div>
                <div className="text-slate-500">Email</div>
                <div className="font-medium text-slate-900 break-all">
                  {profile.email}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <FontAwesomeIcon icon={faIdBadge} className="mt-1 text-slate-400" />
              <div>
                <div className="text-slate-500">Member since</div>
                <div className="font-medium text-slate-900">
                  {formatDate(profile.createdAt)}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          {hunterProfile ? (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {hunterProfile.headline || 'Freelancer'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Hunter profile created {formatDate(hunterProfile.createdAt)}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <FontAwesomeIcon icon={faLayerGroup} className="text-slate-400" />
                  Skills
                </div>
                {skills.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {skills.map(skill => (
                      <Tag key={skill} color="blue" className="!m-0">
                        {skill}
                      </Tag>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-slate-400">No skills listed</p>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <FontAwesomeIcon icon={faBriefcase} className="text-slate-400" />
                  Categories of interest
                </div>
                {hunterProfile.subcategories.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {hunterProfile.subcategories.map(sub => (
                      <Tag key={sub.id} className="!m-0">
                        {sub.categoryName} • {sub.name}
                      </Tag>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-slate-400">
                    No categories selected
                  </p>
                )}
              </div>
            </div>
          ) : providerProfile ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                <FontAwesomeIcon icon={faBuilding} className="text-slate-400" />
                {providerProfile.companyName}
              </div>
              {providerProfile.website && (
                <a
                  href={providerProfile.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-indigo-700 hover:text-indigo-900"
                >
                  <FontAwesomeIcon icon={faGlobe} />
                  {providerProfile.website}
                </a>
              )}
              <p className="text-sm text-slate-500">
                Provider since {formatDate(providerProfile.createdAt)}
              </p>
            </div>
          ) : (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="This user hasn't completed a profile yet"
            />
          )}
        </section>
      </div>
    </div>
  )
}
