export default function Loading() {
  return (
    <div className="min-h-[80vh] w-full flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-line border-t-green rounded-full animate-spin"></div>
        <p className="text-muted text-sm font-medium animate-pulse">Loading...</p>
      </div>
    </div>
  )
}
