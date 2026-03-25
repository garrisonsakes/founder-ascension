'use client'

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md">
        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-red-500/[0.08] flex items-center justify-center">
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-6 h-6 text-red-500">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
        </div>
        <h2 className="text-[15px] font-semibold text-slate-300">Something went wrong</h2>
        <p className="text-[13px] text-slate-600 mt-1 mb-6">{error.message}</p>
        <button
          onClick={reset}
          className="h-10 px-4 rounded-xl text-[13px] font-semibold bg-teal-500 text-slate-950 hover:brightness-110 transition-all"
        >
          Try again
        </button>
      </div>
    </div>
  )
}
