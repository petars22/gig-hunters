import { Link } from 'react-router-dom'
import {
  faMagnifyingGlass,
  faBriefcase,
  faHandshake,
  faStar,
  faRocket,
  faShieldHalved,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

const features = [
  {
    icon: faMagnifyingGlass,
    title: 'Find the perfect gig',
    description:
      'Browse hundreds of freelance projects across every category — design, development, writing, marketing and more.',
  },
  {
    icon: faBriefcase,
    title: 'Post a gig in minutes',
    description:
      'Describe your project, set your budget, and let talented freelancers come to you with proposals.',
  },
  {
    icon: faHandshake,
    title: 'Work with confidence',
    description:
      'Built-in proposals, milestones and reviews keep both sides protected from start to finish.',
  },
]

const steps = [
  {
    number: '1',
    title: 'Create your account',
    description:
      'Sign up in seconds as a Gig Hunter (freelancer) or a Gig Provider (client).',
  },
  {
    number: '2',
    title: 'Post or apply',
    description:
      'Providers post gigs with budget and deadline. Hunters browse and send proposals.',
  },
  {
    number: '3',
    title: 'Get hired & paid',
    description:
      'Agree on terms, deliver the work, get reviewed and grow your reputation.',
  },
]

export default function Home() {
  return (
    <div className="bg-gradient-to-b from-slate-50 via-white to-slate-50">

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100 via-white to-transparent" />
        <div className="max-w-7xl mx-auto px-6 pt-20 pb-5 text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold uppercase tracking-wider">
            <FontAwesomeIcon icon={faRocket} />
            Freelance, simplified
          </span>

          <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900">
            The marketplace where{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              great gigs
            </span>{' '}
            find great talent.
          </h1>

          <p className="mt-6 pt-6 mx-auto text-lg text-slate-600">
            GigHunter connects freelancers with clients who need work done.
            Post a gig, send a proposal, get hired — all in one place.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow-lg shadow-indigo-200 hover:shadow-xl hover:opacity-95 transition"
            >
              Join us
              <FontAwesomeIcon icon={faRocket} />
            </Link>
            <Link
              to="/authentication"
              className="inline-flex items-center justify-center px-7 py-3 rounded-xl bg-white text-slate-900 font-semibold border border-slate-200 hover:bg-slate-50 transition"
            >
              I already have an account
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-slate-500">
            <span className="flex items-center gap-2">
              <FontAwesomeIcon icon={faShieldHalved} className="text-indigo-500" />
              Secure proposals
            </span>
            <span className="flex items-center gap-2">
              <FontAwesomeIcon icon={faStar} className="text-indigo-500" />
              Verified reviews
            </span>
            <span className="flex items-center gap-2">
              <FontAwesomeIcon icon={faHandshake} className="text-indigo-500" />
              No hidden fees
            </span>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
            Everything you need to get work done
          </h2>
          <p className="mt-3 text-slate-600">
            Whether you're hiring or hunting, GigHunter gives you the tools to
            move from idea to delivery without the friction.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map(feature => (
            <div
              key={feature.title}
              className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-xl shadow-md">
                <FontAwesomeIcon icon={feature.icon} />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-slate-900">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold">How it works</h2>
            <p className="mt-3 text-slate-300">
              Three simple steps to get started on GigHunter.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map(step => (
              <div
                key={step.number}
                className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold">
                  {step.number}
                </div>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-20">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-purple-600 p-10 sm:p-14 text-center shadow-xl">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Ready to start hunting?
          </h2>
          <p className="mt-3 pt-4 text-indigo-100 mx-auto">
            Join GigHunter today and turn your skills — or your project — into
            something real.
          </p>
          <Link
            to="/register"
            className="mt-8 inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-white text-indigo-700 font-semibold shadow-lg hover:bg-slate-100 transition"
          >
            Join us
            <FontAwesomeIcon icon={faRocket} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-500">
          <span>© {new Date().getFullYear()} GigHunter. All rights reserved.</span>
          <span>Built for freelancers and the people who need them.</span>
        </div>
      </footer>
    </div>
  )
}