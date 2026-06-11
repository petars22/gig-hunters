
import LoginForm from "./components/LoginForm"

export default function Login() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 p-4">
            <div className="w-full max-w-md">
                <LoginForm />
            </div>
        </div>
    )
}