/**
 * Floating AI Shopping Assistant for Sanskriti Fete.
 *
 * Behaviour:
 *   1. Tries POST /api/assistant/chat  (backend; may use an LLM for wording).
 *   2. If the backend is unreachable, silently falls back to the local
 *      rule-based engine in ./engine so the static deployment still works.
 *
 * The badge in the header always states which mode produced the current reply,
 * so a rule-based answer is never presented as an LLM answer.
 */

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, X, Send, Star, Loader2 } from 'lucide-react'
import { recommend, formatINR, type AssistantProduct } from './engine'
import './assistant.css'

type Mode = 'rule-based' | 'llm-assisted' | 'offline-rule-based'

type Message = {
  id: number
  role: 'user' | 'assistant'
  text: string
  products?: AssistantProduct[]
  mode?: Mode
}

type ChatResponse = {
  reply: string
  products: AssistantProduct[]
  mode: 'rule-based' | 'llm-assisted'
}

const SUGGESTIONS = [
  'Show sarees under ₹2000',
  'Suggest jewellery for a wedding',
  'Find festive gifts',
  'Cheapest handbags',
]

const MODE_LABEL: Record<Mode, string> = {
  'llm-assisted': 'AI assisted',
  'rule-based': 'Smart search',
  'offline-rule-based': 'Offline smart search',
}

let messageId = 0
const nextId = () => ++messageId

export default function ChatAssistant({
  products,
  addCart,
}: {
  products: AssistantProduct[]
  addCart: (p: any) => void
}) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<Message[]>([
    {
      id: nextId(),
      role: 'assistant',
      text: 'Namaste! I am the Sanskriti Fete shopping assistant. Ask me for anything — try "show sarees under ₹2000" or "suggest jewellery for a wedding".',
    },
  ])

  const scrollRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  // Keep the newest message in view.
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, busy, open])

  // Focus the input when the panel opens.
  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  // Escape closes the panel.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  async function ask(text: string) {
    const question = text.trim()
    if (!question || busy) return

    setMessages((prev) => [...prev, { id: nextId(), role: 'user', text: question }])
    setDraft('')
    setBusy(true)

    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 15000)
      let data: ChatResponse | null = null

      try {
        const res = await fetch('/api/assistant/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: question }),
          signal: controller.signal,
        })
        if (res.ok) data = (await res.json()) as ChatResponse
      } catch {
        // Backend unreachable (static deployment, server not running, offline).
        data = null
      } finally {
        clearTimeout(timer)
      }

      if (data && typeof data.reply === 'string') {
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: 'assistant',
            text: data.reply,
            products: Array.isArray(data.products) ? data.products : [],
            mode: data.mode,
          },
        ])
      } else {
        const local = recommend(question, products, { limit: 4 })
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: 'assistant',
            text: local.reply,
            products: local.products,
            mode: 'offline-rule-based',
          },
        ])
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        className={`sf-chat-fab ${open ? 'hidden' : ''}`}
        onClick={() => setOpen(true)}
        aria-label="Open shopping assistant"
      >
        <Sparkles size={20} />
        <span>Ask AI</span>
      </button>

      <div
        className={`sf-chat-panel ${open ? 'open' : ''}`}
        role="dialog"
        aria-label="Sanskriti Fete shopping assistant"
        aria-hidden={!open}
      >
        <header className="sf-chat-head">
          <div className="sf-chat-avatar">
            <Sparkles size={16} />
          </div>
          <div className="sf-chat-title">
            <strong>Shopping Assistant</strong>
            <small>Festive picks, instantly</small>
          </div>
          <button className="sf-chat-close" onClick={() => setOpen(false)} aria-label="Close assistant">
            <X size={18} />
          </button>
        </header>

        <div className="sf-chat-body" ref={scrollRef}>
          {messages.map((m) => (
            <div key={m.id} className={`sf-msg sf-msg-${m.role}`}>
              <div className="sf-bubble">
                {m.text}
                {m.role === 'assistant' && m.mode && (
                  <span className={`sf-mode sf-mode-${m.mode}`}>{MODE_LABEL[m.mode]}</span>
                )}
              </div>

              {m.products && m.products.length > 0 && (
                <div className="sf-pick-grid">
                  {m.products.map((p) => (
                    <div className="sf-pick" key={String(p.id)}>
                      <Link to={`/product/${p.id}`} onClick={() => setOpen(false)} className="sf-pick-img">
                        <img
                          src={p.image}
                          alt={p.name}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = '/images/ethnic-wear.png'
                          }}
                        />
                      </Link>
                      <div className="sf-pick-info">
                        <Link to={`/product/${p.id}`} onClick={() => setOpen(false)}>
                          <h4>{p.name}</h4>
                        </Link>
                        <div className="sf-pick-meta">
                          <span className="sf-pick-rating">
                            <Star size={11} fill="currentColor" /> {p.rating}
                          </span>
                          <span className="sf-pick-cat">{p.category}</span>
                        </div>
                        <div className="sf-pick-price">
                          <strong>{formatINR(p.price)}</strong>
                          {p.originalPrice > p.price && <del>{formatINR(p.originalPrice)}</del>}
                        </div>
                        <button className="sf-pick-add" onClick={() => addCart(p)}>
                          Add to Bag
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {busy && (
            <div className="sf-msg sf-msg-assistant">
              <div className="sf-bubble sf-typing">
                <Loader2 size={14} className="sf-spin" /> Looking through the catalogue...
              </div>
            </div>
          )}
        </div>

        {messages.length <= 1 && (
          <div className="sf-chips">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => ask(s)} disabled={busy}>
                {s}
              </button>
            ))}
          </div>
        )}

        <form
          className="sf-chat-input"
          onSubmit={(e) => {
            e.preventDefault()
            ask(draft)
          }}
        >
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask for sarees, gifts, a budget..."
            aria-label="Message the shopping assistant"
            maxLength={500}
            disabled={busy}
          />
          <button type="submit" disabled={busy || !draft.trim()} aria-label="Send message">
            <Send size={16} />
          </button>
        </form>
      </div>
    </>
  )
}
