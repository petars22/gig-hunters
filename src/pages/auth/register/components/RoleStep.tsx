import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faMagnifyingGlass,
  faBriefcase,
  faArrowRight,
} from '@fortawesome/free-solid-svg-icons'
import { Button } from 'antd'
import { useState } from 'react'

export type Role = 'hunter' | 'provider'

interface RoleStepProps {
  initialRole?: Role
  onContinue: (role: Role) => void
}

const roleOptions = [
  {
    value: 'hunter' as const,
    title: 'Gig Hunter',
    subtitle: 'I want to find work',
    description:
      'Browse gigs, send proposals and get hired by clients around the world.',
    icon: faMagnifyingGlass,
  },
  {
    value: 'provider' as const,
    title: 'Gig Provider',
    subtitle: 'I want to hire talent',
    description:
      'Post gigs, review proposals and hire freelancers to get your work done.',
    icon: faBriefcase,
  },
]

export default function RoleStep({ initialRole, onContinue }: RoleStepProps) {
  const [selected, setSelected] = useState<Role | undefined>(initialRole)
  const [touched, setTouched] = useState(false)

  const handleContinue = () => {
    if (!selected) {
      setTouched(true)
      return
    }
    onContinue(selected)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900">Join GigHunter</h2>
        <p className="text-sm text-slate-500 mt-1">
          How do you want to use the platform?
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {roleOptions.map(option => {
          const isActive = selected === option.value
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                setSelected(option.value)
                setTouched(false)
              }}
              className={`p-5 rounded-xl border text-left transition h-full ${
                isActive
                  ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/30'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center text-white text-base mb-3 ${
                  isActive
                    ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
                    : 'bg-slate-400'
                }`}
              >
                <FontAwesomeIcon icon={option.icon} />
              </div>
              <div className="font-semibold text-slate-900 text-sm">
                {option.title}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">{option.subtitle}</div>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                {option.description}
              </p>
            </button>
          )
        })}
      </div>

      {touched && !selected && (
        <p className="text-red-500 text-sm text-center">
          Please choose how you want to use GigHunter.
        </p>
      )}

      <Button
        type="primary"
        size="large"
        block
        onClick={handleContinue}
        disabled={!selected}
      >
        Continue <FontAwesomeIcon icon={faArrowRight} className="ml-1" />
      </Button>
    </div>
  )
}
