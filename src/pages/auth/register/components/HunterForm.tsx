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

const hunterSchema = z
  .object({
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(50, 'Username is too long'),
    email: z.string().min(1, 'Email is required').email('Enter a valid email'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
    headline: z
      .string()
      .min(3, 'Tell us in a few words what you do')
      .max(80, 'Keep your headline under 80 characters'),
    skills: z.string().min(2, 'Add at least one skill'),
  })
  .refine(d => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

type HunterFormData = z.infer<typeof hunterSchema>

interface HunterFormProps {
  onBack: () => void
  onSuccess: () => void
  subcategoryIds: string[]
}

export default function HunterForm({ onBack, onSuccess, subcategoryIds }: HunterFormProps) {
  const [submitting, setSubmitting] = useState(false)
  const setSession = useAuthStore(state => state.setSession)

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<HunterFormData>({
    resolver: zodResolver(hunterSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      headline: '',
      skills: '',
    },
  })

  const submitForm = async (data: HunterFormData) => {
    try {
      setSubmitting(true)
      const { data: tokens } = await authService.customerRegister({
        username: data.username,
        email: data.email,
        password: data.password,
        role: 'hunter',
        headline: data.headline,
        skills: data.skills,
        subcategoryIds,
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
          Set up your hunter profile
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Help clients find you with a few quick details.
        </p>
      </div>

      <form onSubmit={handleSubmit(submitForm)} className="flex flex-col gap-4">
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
            name="headline"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder='Professional headline (e.g. "Full-stack React developer")'
                status={errors.headline ? 'error' : ''}
              />
            )}
          />
          {errors.headline && (
            <p className="text-red-500 text-sm mt-1">{errors.headline.message}</p>
          )}
        </div>

        <div>
          <Controller
            name="skills"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder="Skills (comma-separated, e.g. React, Node.js, Figma)"
                status={errors.skills ? 'error' : ''}
              />
            )}
          />
          {errors.skills && (
            <p className="text-red-500 text-sm mt-1">{errors.skills.message}</p>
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
            Create hunter account
          </Button>
        </div>
      </form>
    </div>
  )
}
