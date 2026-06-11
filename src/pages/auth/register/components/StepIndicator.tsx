interface StepIndicatorProps {
  step: number
  totalSteps?: number
}

export default function StepIndicator({ step, totalSteps = 2 }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-2 mb-6">
      {Array.from({ length: totalSteps }).map((_, i) => {
        const index = i + 1
        const isActive = index === step
        const isDone = index < step
        return (
          <div key={index} className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition ${
                isActive
                  ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md'
                  : isDone
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              {index}
            </div>
            {index < totalSteps && (
              <div
                className={`w-8 h-px ${
                  isDone ? 'bg-indigo-300' : 'bg-slate-200'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
