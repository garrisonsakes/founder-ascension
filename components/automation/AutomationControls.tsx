'use client'

interface Props {
  scale: number
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
}

export default function AutomationControls({ scale, onZoomIn, onZoomOut, onReset }: Props) {
  return (
    <div className="absolute top-6 right-6 flex flex-col gap-1.5 bg-gray-900/80 backdrop-blur-sm rounded-lg border border-gray-800 p-1.5">
      <button
        onClick={onZoomIn}
        className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors text-sm font-mono"
        title="Zoom in"
      >
        +
      </button>
      <div className="text-[10px] text-center text-gray-500 tabular-nums">
        {Math.round(scale * 100)}%
      </div>
      <button
        onClick={onZoomOut}
        className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors text-sm font-mono"
        title="Zoom out"
      >
        -
      </button>
      <div className="border-t border-gray-800 my-0.5" />
      <button
        onClick={onReset}
        className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors text-xs"
        title="Reset view"
      >
        R
      </button>
    </div>
  )
}
