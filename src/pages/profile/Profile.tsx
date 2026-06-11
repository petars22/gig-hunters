import { useEffect, useMemo, useState } from 'react'
import { Empty, Spin, Tag, message } from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowUpRightFromSquare,
  faBriefcase,
  faBuilding,
  faEnvelope,
  faIdBadge,
  faLayerGroup,
  faUser,
} from '@fortawesome/free-solid-svg-icons'

import { profileService, type MyProfile } from '@/services/profileService'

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

export default function Profile() {
  const [profile, setProfile] = useState<MyProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    profileService
      .getMe()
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
  }, [])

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
        <div className="bg-white border border-slate-200 rounded-xl py-16">
          <Empty description="Profile could not be loaded" />
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold text-slate-900">My profile</h1>
        <p className="text-slate-500">
          Review your account details and role-specific profile information.
        </p>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[360px_1fr]">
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

        {profile.hunterProfile && (
          <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <FontAwesomeIcon icon={faBriefcase} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  Hunter profile
                </h2>
                <p className="text-sm text-slate-500">
                  Created {formatDate(profile.hunterProfile.createdAt)}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-5">
              <div>
                <div className="text-sm font-medium text-slate-500">Headline</div>
                <p className="mt-1 text-slate-900 font-medium">
                  {profile.hunterProfile.headline || 'No headline added'}
                </p>
              </div>

              <div>
                <div className="text-sm font-medium text-slate-500">Skills</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {skills.length > 0 ? (
                    skills.map(skill => <Tag key={skill}>{skill}</Tag>)
                  ) : (
                    <span className="text-slate-400">No skills added</span>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                  <FontAwesomeIcon icon={faLayerGroup} />
                  Categories
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {profile.hunterProfile.subcategories.length > 0 ? (
                    profile.hunterProfile.subcategories.map(subcategory => (
                      <Tag key={subcategory.id} color="geekblue">
                        {subcategory.categoryName} / {subcategory.name}
                      </Tag>
                    ))
                  ) : (
                    <span className="text-slate-400">No categories selected</span>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {profile.providerProfile && (
          <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center">
                <FontAwesomeIcon icon={faBuilding} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  Company profile
                </h2>
                <p className="text-sm text-slate-500">
                  Created {formatDate(profile.providerProfile.createdAt)}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-5">
              <div>
                <div className="text-sm font-medium text-slate-500">
                  Company name
                </div>
                <p className="mt-1 text-slate-900 font-medium">
                  {profile.providerProfile.companyName}
                </p>
              </div>

              <div>
                <div className="text-sm font-medium text-slate-500">Website</div>
                {profile.providerProfile.website ? (
                  <a
                    href={profile.providerProfile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-2 text-indigo-700 hover:text-indigo-900 font-medium"
                  >
                    {profile.providerProfile.website}
                    <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                  </a>
                ) : (
                  <p className="mt-1 text-slate-400">No website added</p>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}