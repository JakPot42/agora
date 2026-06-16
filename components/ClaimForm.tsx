'use client'

import { useState } from 'react'

const CATEGORIES = [
  { id: 'belief', label: 'Belief', description: 'Something I think is true' },
  { id: 'value', label: 'Value', description: 'Something I think matters' },
  { id: 'need', label: 'Need', description: 'Something I think is missing' },
  { id: 'proposal', label: 'Proposal', description: 'Something I think we should do' },
] as const

type Category = typeof CATEGORIES[number]['id']

export default function ClaimForm({ onSubmitted }: { onSubmitted?: () => void }) {
  const [content, setContent] = useState('')
  const [author, setAuthor] = useState('')
  const [category, setCategory] = useState<Category>('belief')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (content.trim().length < 10) {
      setMessage({ type: 'error', text: 'Claim must be at least 10 characters.' })
      return
    }
    setSubmitting(true)
    setMessage(null)
    try {
      const res = await fetch('/api/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, author, category }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Submission failed')
      }
      setContent('')
      setAuthor('')
      setCategory('belief')
      setMessage({ type: 'success', text: 'Your claim has entered the forum.' })
      onSubmitted?.()
    } catch (e) {
      setMessage({ type: 'error', text: e instanceof Error ? e.message : 'Unknown error' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          What do you want to put into the forum?
        </label>
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="State your belief, value, need, or proposal clearly and specifically…"
          rows={3}
          className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent resize-none text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-2 rounded-lg border text-left transition-colors ${
                category === cat.id
                  ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                  : 'border-gray-600 bg-gray-800 text-gray-400 hover:border-gray-500'
              }`}
            >
              <div className="text-sm font-medium">{cat.label}</div>
              <div className="text-xs opacity-70">{cat.description}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Name or role <span className="text-gray-500">(optional)</span>
        </label>
        <input
          type="text"
          value={author}
          onChange={e => setAuthor(e.target.value)}
          placeholder="Anonymous"
          maxLength={80}
          className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm"
        />
      </div>

      {message && (
        <div className={`text-sm px-3 py-2 rounded-lg ${
          message.type === 'success'
            ? 'bg-green-900/40 text-green-300 border border-green-700'
            : 'bg-red-900/40 text-red-300 border border-red-700'
        }`}>
          {message.text}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-gray-900 font-semibold rounded-lg transition-colors text-sm"
      >
        {submitting ? 'Submitting…' : 'Submit to Forum'}
      </button>
    </form>
  )
}
