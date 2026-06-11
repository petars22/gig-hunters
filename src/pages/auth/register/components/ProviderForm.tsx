import { Input, Button } from 'antd'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { isAxiosError } from 'axios'
import { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons'

import { authService } from '@/services/authServices'
import { useAuthStore } from '@/stores/authStore'

const providerSchema = z
  .object({
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(50, 'Username is too long'),
    email: z.string().min(1, 'Email is required').email('Enter a valid email'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
    companyName: z
      .string()
      .min(2, 'Company name is required')
      .max(80, 'Company name is too long'),
    website: z
      .string()
      .trim()
      .url('Enter a valid URL (e.g. https://example.com)')
      .or(z.literal('')),
  })
  .refine(d => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

type ProviderFormData = z.infer<typeof providerSchema>

interface ProviderFormProps {
  onBack: () => void
  onSuccess: () => void
}

export default function ProviderForm({ onBack, onSuccess }: ProviderFormProps) {
  const [submitting, setSubmitting] = useState(false)
  const setSession = useAuthStore(state => state.setSession)

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ProviderFormData>({
    resolver: zodResolver(providerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      companyName: '',
      website: '',
    },
  })

  const submitForm = async (data: ProviderFormData) => {
    try {
      setSubmitting(true)
      const { data: tokens } = await authService.customerRegister({
        username: data.username,
        email: data.email,
        password: data.password,
        role: 'provider',
        companyName: data.companyName,
        website: data.website || undefined,
      })

      setSession({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        role: tokens.role,
        username: tokens.username,
      })

      onSuccess()
    } catch (err) {
      if (!isAxiosError(err)) throw err
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900">
          Set up your provider profile
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Tell freelancers a bit about your business.
        </p>
      </div>

      <form onSubmit={handleSubmit(submitForm)} className="flex flex-col gap-4">
        <div>
          <Controller
            name="companyName"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder="Company name"
                status={errors.companyName ? 'error' : ''}
              />
            )}
          />
          {errors.companyName && (
            <p className="text-red-500 text-sm mt-1">
              {errors.companyName.message}
            </p>
          )}
        </div>

        <div>
          <Controller
            name="website"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder="Website (optional, e.g. https://acme.com)"
                status={errors.website ? 'error' : ''}
              />
            )}
          />
          {errors.website && (
            <p className="text-red-500 text-sm mt-1">{errors.website.message}</p>
          )}
        </div>

        <div>
          <Controller
            name="username"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder="Username"
                status={errors.username ? 'error' : ''}
              />
            )}
          />
          {errors.username && (
            <p className="text-red-500 text-sm mt-1">{errors.username.message}</p>
          )}
        </div>

        <div>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder="Email"
                type="email"
                status={errors.email ? 'error' : ''}
              />
            )}
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
          )}
        </div>

        <div>
          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <Input.Password
                {...field}
                placeholder="Password"
                status={errors.password ? 'error' : ''}
              />
            )}
          />
          {errors.password && (
            <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
          )}
        </div>

        <div>
          <Controller
            name="confirmPassword"
            control={control}
            render={({ field }) => (
              <Input.Password
                {...field}
                placeholder="Confirm password"
                status={errors.confirmPassword ? 'error' : ''}
              />
            )}
          />
          {errors.confirmPassword && (
            <p className="text-red-500 text-sm mt-1">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <Button size="large" onClick={onBack} disabled={submitting}>
            <FontAwesomeIcon icon={faArrowLeft} className="mr-1" /> Back
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={submitting}
          >
            Create provider account
          </Button>
        </div>
      </form>
    </div>
  )
}
