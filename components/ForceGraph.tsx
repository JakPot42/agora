'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import * as d3 from 'd3'
import { useRouter } from 'next/navigation'

interface GraphNode {
  id: number
  label: string
  description: string
  strength: number
}

interface GraphEdge {
  id: number
  sourceId: number
  targetId: number
  type: 'tension' | 'bridge'
  label: string
  description: string
}

interface SimNode extends d3.SimulationNodeDatum {
  id: number
  label: string
  description: string
  strength: number
}

interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  id: number
  type: 'tension' | 'bridge'
  label: string
  description: string
  edgeId: number
}

function nodeRadius(strength: number) {
  return 22 + strength * 28
}

export default function ForceGraph() {
  const svgRef = useRef<SVGSVGElement>(null)
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tooltip, setTooltip] = useState<{ text: string; x: number; y: number } | null>(null)

  const fetchAndRender = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/graph')
      if (!res.ok) throw new Error('Failed to load graph data')
      const data: { nodes: GraphNode[]; edges: GraphEdge[] } = await res.json()
      renderGraph(data.nodes, data.edges)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fetchAndRender() }, [fetchAndRender])

  function renderGraph(gnodes: GraphNode[], gedges: GraphEdge[]) {
    const el = svgRef.current
    if (!el) return

    const svg = d3.select(el)
    svg.selectAll('*').remove()

    const width = el.clientWidth || 900
    const height = el.clientHeight || 600

    const nodeById = new Map(gnodes.map(n => [n.id, n]))

    const simNodes: SimNode[] = gnodes.map(n => ({ ...n }))
    const nodeMap = new Map(simNodes.map(n => [n.id, n]))

    const simLinks: SimLink[] = gedges
      .filter(e => nodeById.has(e.sourceId) && nodeById.has(e.targetId))
      .map(e => ({
        source: nodeMap.get(e.sourceId)!,
        target: nodeMap.get(e.targetId)!,
        id: e.id,
        type: e.type as 'tension' | 'bridge',
        label: e.label,
        description: e.description,
        edgeId: e.id,
      }))

    const simulation = d3.forceSimulation<SimNode>(simNodes)
      .force('link', d3.forceLink<SimNode, SimLink>(simLinks).id(d => d.id).distance(200))
      .force('charge', d3.forceManyBody<SimNode>().strength(-400))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide<SimNode>().radius(d => nodeRadius(d.strength) + 20))

    const g = svg.append('g')

    svg.call(
      d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.3, 3])
        .on('zoom', e => g.attr('transform', e.transform))
    )

    const link = g.append('g')
      .selectAll<SVGLineElement, SimLink>('line')
      .data(simLinks)
      .join('line')
      .attr('stroke', d => d.type === 'tension' ? '#ef4444' : '#22c55e')
      .attr('stroke-width', d => d.type === 'tension' ? 2.5 : 2)
      .attr('stroke-dasharray', d => d.type === 'bridge' ? '6,4' : null)
      .attr('opacity', 0.8)
      .style('cursor', d => d.type === 'tension' ? 'pointer' : 'default')
      .on('mouseenter', function (event: MouseEvent, d) {
        d3.select(this).attr('stroke-width', 5)
        setTooltip({
          text: d.type === 'tension'
            ? `⚡ ${d.label} — click to deliberate`
            : `🌉 ${d.label}`,
          x: event.clientX,
          y: event.clientY,
        })
      })
      .on('mousemove', function (event: MouseEvent) {
        setTooltip(prev => prev ? { ...prev, x: event.clientX, y: event.clientY } : null)
      })
      .on('mouseleave', function (_, d) {
        d3.select(this).attr('stroke-width', d.type === 'tension' ? 2.5 : 2)
        setTooltip(null)
      })
      .on('click', function (_, d) {
        if (d.type === 'tension') router.push(`/deliberate/${d.edgeId}`)
      })

    const node = g.append('g')
      .selectAll<SVGGElement, SimNode>('g')
      .data(simNodes)
      .join('g')
      .style('cursor', 'grab')
      .call(
        d3.drag<SVGGElement, SimNode>()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart()
            d.fx = d.x; d.fy = d.y
          })
          .on('drag', (event, d) => { d.fx = event.x; d.fy = event.y })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0)
            d.fx = null; d.fy = null
          })
      )

    node.append('circle')
      .attr('r', d => nodeRadius(d.strength))
      .attr('fill', '#fbbf24')
      .attr('stroke', '#d97706')
      .attr('stroke-width', 2.5)
      .attr('opacity', 0.92)
      .on('mouseenter', function (event: MouseEvent, d) {
        d3.select(this).attr('fill', '#f59e0b').attr('r', nodeRadius(d.strength) + 4)
        setTooltip({ text: d.description, x: event.clientX, y: event.clientY })
      })
      .on('mousemove', function (event: MouseEvent) {
        setTooltip(prev => prev ? { ...prev, x: event.clientX, y: event.clientY } : null)
      })
      .on('mouseleave', function (_, d) {
        d3.select(this).attr('fill', '#fbbf24').attr('r', nodeRadius(d.strength))
        setTooltip(null)
      })

    node.append('text')
      .text(d => d.label)
      .attr('text-anchor', 'middle')
      .attr('dy', d => nodeRadius(d.strength) + 18)
      .attr('font-size', '12px')
      .attr('font-weight', '600')
      .attr('fill', '#e5e7eb')
      .style('pointer-events', 'none')
      .style('text-shadow', '0 1px 4px rgba(0,0,0,0.8)')

    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as SimNode).x ?? 0)
        .attr('y1', d => (d.source as SimNode).y ?? 0)
        .attr('x2', d => (d.target as SimNode).x ?? 0)
        .attr('y2', d => (d.target as SimNode).y ?? 0)

      node.attr('transform', d => `translate(${d.x ?? 0},${d.y ?? 0})`)
    })
  }

  return (
    <div className="relative w-full h-full">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-950/80 z-10">
          <div className="text-amber-400 text-lg animate-pulse">Loading collective mind…</div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="text-red-400 bg-gray-900 px-6 py-4 rounded-lg">{error}</div>
        </div>
      )}
      {tooltip && (
        <div
          className="fixed z-50 max-w-xs bg-gray-800 border border-gray-600 text-gray-200 text-sm px-3 py-2 rounded-lg shadow-xl pointer-events-none"
          style={{ left: tooltip.x + 12, top: tooltip.y - 10 }}
        >
          {tooltip.text}
        </div>
      )}
      <svg ref={svgRef} className="w-full h-full bg-gray-950" />
      <div className="absolute bottom-4 left-4 flex gap-4 text-xs text-gray-400">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-full bg-amber-400" />
          Agreement cluster
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-5 border-t-2 border-red-500" />
          Tension (click to deliberate)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-5 border-t-2 border-dashed border-green-500" />
          Bridge
        </span>
      </div>
    </div>
  )
}
