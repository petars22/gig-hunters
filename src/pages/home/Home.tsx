export default function Home () {
    return (
        <div id="home" className="min-h-screen bg-gray-100">
            <section className="max-w-6xl mx-auto px-6 py-20 text-center">
                <h1 className="text-5xl font-bold text-gray-900 mb-4">
                Welcome to My React App
                </h1>

                <p className="text-lg text-gray-600 mb-8">
                Built with React, Vite and Tailwind CSS.
                </p>

                <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition">
                Get Started
                </button>
            </section>

            <section className="max-w-6xl mx-auto px-6 pb-20">
                <h2 className="text-3xl font-semibold text-center mb-10">
                Features
                </h2>

                <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow">
                    <h3 className="text-xl font-semibold mb-3">
                    Fast
                    </h3>

                    <p className="text-gray-600">
                    Powered by Vite for lightning-fast development.
                    </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow">
                    <h3 className="text-xl font-semibold mb-3">
                    Modern
                    </h3>

                    <p className="text-gray-600">
                    Built with modern React hooks and best practices.
                    </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow">
                    <h3 className="text-xl font-semibold mb-3">
                    Responsive
                    </h3>

                    <p className="text-gray-600">
                    Looks great on desktop, tablet and mobile devices.
                    </p>
                </div>
                </div>
            </section>
            </div>
    )
}