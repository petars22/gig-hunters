import { Link } from 'react-router-dom'

export default function Header({ search }) {
  return (
    <header className="bg-gray-900 text-white shadow-md">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
        <h1 className="text-xl font-bold">
          My App
        </h1>

        {search && (
          <input
            type="text"
            placeholder="Search..."
            className="px-3 bg-white py-2 rounded-md text-black"
          />
        )}

        <nav>
          <ul className="flex gap-6">
            <li>
              <Link
                to="/"
                className="hover:text-blue-400 transition"
              >
                Home
              </Link>
            </li>

            <li>
              <Link
                to="/games"
                className="hover:text-blue-400 transition"
              >
                Games
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}