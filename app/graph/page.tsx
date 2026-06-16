import Link from 'next/link'
import ForceGraph from '@/components/ForceGraph'

export const metadata = { title: 'Knowledge Graph — Agora' }

export default function GraphPage() {
  return (
    <div className="h-screen flex flex-col bg-gray-950">
      <header className="shrink-0 border-b border-gray-800 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-gray-500 hover:text-gray-300 text-sm transition-colors">
            ← Forum
          </Link>
          <div>
            <span className="text-sm font-semibold text-amber-400">Knowledge Graph</span>
            <span className="text-xs text-gray-600 ml-2">Drag nodes · Scroll to zoom · Click tensions to deliberate</span>
          </div>
        </div>
      </header>
      <div className="flex-1 overflow-hidden">
        <ForceGraph />
      </div>
    </div>
  )
}
