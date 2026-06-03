export default function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />

        <p className="mt-4 text-gray-600">
          Loading...
        </p>
      </div>
    </div>
  )
}