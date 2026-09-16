'use client'

import { useEffect } from 'react'
import { Container } from '@/components/ui/Container'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error)
  }, [error])

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 grid place-items-center bg-paper">
        <Container className="text-center max-w-lg">
          <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl font-black">
            !
          </div>
          <h1 className="text-4xl font-bold mb-4">Something went wrong</h1>
          <p className="text-muted mb-8 text-lg">
            We&apos;ve encountered an unexpected error. Please try again.
          </p>
          <button
            onClick={() => reset()}
            className="inline-flex px-6 py-3.5 rounded-full font-extrabold bg-ink text-white hover:bg-ink/90 transition-colors"
          >
            Try again
          </button>
        </Container>
      </main>
    </div>
  )
}
