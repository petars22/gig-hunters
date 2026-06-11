import { Input, Button } from 'antd'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { useState } from 'react'
import { authService } from '@/services/authServices'
import { useAuthStore } from '@/stores/authStore'
import { ROLE_HOME } from '@/router/routes'

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Enter a valid email'),

  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
})

type LoginFormData = z.infer<typeof loginSchema>

export default function LoginForm() {
const navigate = useNavigate()
const [submitting, setSubmitting] = useState(false)
  const setSession = useAuthStore(state => state.setSession)
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const submitForm = async (data: LoginFormData) => {
    try {
      setSubmitting(true)
      const { data: tokens } = await authService.login(data)
      setSession({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        role: tokens.role,
        username: tokens.username,
      })

      navigate(ROLE_HOME[tokens.role] ?? '/', { replace: true })
    } catch (err) {
      if (!isAxiosError(err)) throw err
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      id="login-form"
      className="p-8 bg-white rounded-2xl shadow-2xl"
    >
      <div className="text-center mb-6">
        <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold">
          G
        </div>
        <h2 className="text-2xl font-bold text-slate-900">
          Welcome back
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Sign in to continue to GigHunter
        </p>
      </div>

      <form
        onSubmit={handleSubmit(submitForm)}
        className="flex flex-col gap-4"
      >
        <div>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type="email"
                placeholder="Email"
                status={
                  errors.email
                    ? 'error'
                    : ''
                }
              />
            )}
          />

          {errors.email && (
            <p className="text-red-500 text-sm mt-1">
              {errors.email.message}
            </p>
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
                status={
                  errors.password
                    ? 'error'
                    : ''
                }
              />
            )}
          />

          {errors.password && (
            <p className="text-red-500 text-sm mt-1">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          loading={submitting}
        >
          Login
        </Button>
      </form>

      <p className="text-center pt-4 text-sm text-slate-500 mt-4">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="text-indigo-600 hover:underline font-medium">
          Create one
        </Link>
      </p>
    </div>
  )
}