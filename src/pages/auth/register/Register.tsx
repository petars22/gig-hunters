import RegisterForm from './components/RegisterForm'

export default function Register() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 p-4">
      <div className="w-full max-w-lg">
        <RegisterForm />
      </div>
    </div>
  )
}
