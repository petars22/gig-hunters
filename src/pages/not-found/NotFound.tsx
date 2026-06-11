import { Link, useNavigate } from 'react-router-dom'
import { Button } from 'antd'
import { ArrowLeftOutlined, HomeOutlined } from '@ant-design/icons'

export default function NotFound() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 p-4 overflow-hidden relative">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(99,102,241,0.35), transparent 40%), radial-gradient(circle at 80% 80%, rgba(168,85,247,0.35), transparent 40%)',
        }}
      />

      <div className="relative w-full max-w-lg bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-10 text-center">
        <div className="relative inline-block">
          <h1 className="text-[8rem] leading-none font-extrabold bg-gradient-to-br from-indigo-500 to-purple-600 bg-clip-text text-transparent select-none">
            404
          </h1>
          <span className="absolute -top-2 -right-4 px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-600">
            Lost
          </span>
        </div>

        <h2 className="mt-2 text-2xl font-bold text-slate-900">
          Page not found
        </h2>

        <p className="mt-3 text-slate-500">
          The page you're looking for doesn't exist or has been moved.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            size="large"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(-1)}
          >
            Go back
          </Button>

          <Link to="/">
            <Button type="primary" size="large" icon={<HomeOutlined />} block>
              Back to home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
