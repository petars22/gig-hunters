import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import StepIndicator from './StepIndicator'
import RoleStep, { type Role } from './RoleStep'
import CategoriesStep from './CategoriesStep'
import HunterForm from './HunterForm'
import ProviderForm from './ProviderForm'
import { ROLE_HOME } from '@/router/routes'

export default function RegisterForm() {
  const navigate = useNavigate()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [role, setRole] = useState<Role | undefined>(undefined)
  const [subcategoryIds, setSubcategoryIds] = useState<string[]>([])

  const totalSteps = role === 'hunter' ? 3 : 2

  const handleRoleContinue = (chosenRole: Role) => {
    setRole(chosenRole)
    setStep(2)
  }

  const handleCategoriesContinue = (ids: string[]) => {
    setSubcategoryIds(ids)
    setStep(3)
  }

  const handleSuccess = () => {
    const target = role === 'hunter' ? ROLE_HOME.Hunter : ROLE_HOME.Provider
    navigate(target, { replace: true })
  }

  const handleBackToRole = () => setStep(1)
  const handleBackToCategories = () => setStep(2)

  return (
    <div className="p-8 bg-white rounded-2xl shadow-2xl">
      <div className="flex flex-col items-center mb-2">
        <div className="w-12 h-12 mb-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold">
          G
        </div>
      </div>

      <StepIndicator step={step} totalSteps={totalSteps} />

      {step === 1 && (
        <RoleStep initialRole={role} onContinue={handleRoleContinue} />
      )}

      {step === 2 && role === 'hunter' && (
        <CategoriesStep
          initialSelected={subcategoryIds}
          onBack={handleBackToRole}
          onContinue={handleCategoriesContinue}
        />
      )}

      {step === 2 && role === 'provider' && (
        <ProviderForm onBack={handleBackToRole} onSuccess={handleSuccess} />
      )}

      {step === 3 && role === 'hunter' && (
        <HunterForm
          onBack={handleBackToCategories}
          onSuccess={handleSuccess}
          subcategoryIds={subcategoryIds}
        />
      )}

      <p className="text-center pt-4 text-sm text-slate-500 mt-6">
        Already have an account?{' '}
        <Link
          to="/authentication"
          className="text-indigo-600 hover:underline font-medium"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
