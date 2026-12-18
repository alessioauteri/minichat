import { useEffect, useRef, useState } from 'react'
import MessageBubble from './MessageBubble'

const API_URL = 'http://localhost:8000'
const USERS = ['tizio', 'caio']

function App() {
  const [username, setUsername] = useState(USERS[0])
  const [text, setText] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState(null)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    async function fetchMessages() {
      try {
        const res = await fetch(`${API_URL}/messages`)
        if (!res.ok) {
          throw new Error(`Errore HTTP ${res.status}`)
        }
        const data = await res.json()
        setMessages(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchMessages()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (!sending) {
      inputRef.current?.focus()
    }
  }, [sending])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!text.trim() || !username.trim() || sending) return

    setSending(true)
    setSendError(null)

    try {
      const res = await fetch(`${API_URL}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender: username.trim(),
          content: text.trim(),
        }),
      })

      if (!res.ok) {
        throw new Error(`Errore HTTP ${res.status}`)
      }

      const created = await res.json()
      setMessages((prev) => [...prev, created])
      setText('')
    } catch (err) {
      setSendError(`Invio fallito: ${err.message}`)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl h-[85vh] bg-white rounded-2xl shadow-lg border border-slate-200 flex flex-col overflow-hidden">
        {/* Header con campo username */}
        <header className="px-5 py-3.5 border-b border-slate-200 bg-white flex items-center justify-between gap-4">
          <h1 className="text-lg font-semibold text-slate-800">Minichat</h1>

          <label className="flex items-center gap-2 text-sm text-slate-600">
            <span>Utente:</span>
            <select
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              {USERS.map((user) => (
                <option key={user} value={user}>
                  {user}
                </option>
              ))}
            </select>
          </label>
        </header>

        {/* Area messaggi scrollabile */}
        <main className="flex-1 overflow-y-auto p-5 bg-slate-50 flex flex-col">
          {loading && (
            <p className="text-sm text-slate-400 m-auto">
              Caricamento messaggi...
            </p>
          )}

          {error && (
            <p className="text-sm text-red-500 m-auto">
              Impossibile caricare i messaggi: {error}
            </p>
          )}

          {!loading && !error && messages.length === 0 && (
            <p className="text-sm text-slate-400 m-auto">
              Nessun messaggio ancora. Scrivi il primo!
            </p>
          )}

          {!loading &&
            !error &&
            messages.map((msg, index) => {
              const prevMsg = messages[index - 1]
              const isSameSenderAsPrev =
                prevMsg && prevMsg.sender === msg.sender
              const isOwn = msg.sender === username

              return (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  isOwn={isOwn}
                  showSender={!isOwn && !isSameSenderAsPrev}
                  isGrouped={Boolean(isSameSenderAsPrev)}
                />
              )
            })}
          <div ref={bottomRef} />
        </main>

        {sendError && (
          <p className="px-4 py-1.5 text-xs text-red-600 bg-red-50 border-t border-red-200">
            {sendError}
          </p>
        )}

        {/* Barra di input fissa in basso */}
        <form
          onSubmit={handleSubmit}
          className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
        >
          <input
            ref={inputRef}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Scrivi un messaggio..."
            disabled={sending}
            className="flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
          />
          <button
            type="submit"
            disabled={!text.trim() || !username.trim() || sending}
            aria-label="Invia messaggio"
            className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-5 h-5 translate-x-0.5"
            >
              <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  )
}

export default App
