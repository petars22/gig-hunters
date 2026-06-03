import { Suspense } from 'react'
import LoadingScreen from '../ui/LoadingScreen'

export default function LazyRoute({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      {children}
    </Suspense>
  )
}