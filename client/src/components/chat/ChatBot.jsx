import { useState, useEffect, useRef, useCallback } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { MessageCircle, X, Minus, RotateCcw, SendHorizonal, Plane } from 'lucide-react'
import { useChat } from '../../hooks/useChat'
import { useAuth } from '../../hooks/useAuth'
import { cn } from '../../lib/utils'

// ── Markdown-like inline renderer ────────────────────────────────────────────
const renderContent = (text) => {
  if (!text) return null
  return text.split('\n').map((line, i) => {
    // Parse **bold** segments
    const boldParts = line.split(/\*\*(.*?)\*\*/g)
    const rendered = boldParts.map((part, j) =>
      j % 2 === 1 ? (
        <strong key={j} className="font-semibold">
          {part}
        </strong>
      ) : (
        part
      ),
    )

    // Bullet point lines
    if (line.trim().startsWith('- ')) {
      return (
        <div key={i} className="flex gap-2 mt-0.5">
          <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[#2d6a4f] shrink-0" />
          <span>{rendered}</span>
        </div>
      )
    }

    // Empty lines → small vertical gap
    if (line.trim() === '') return <div key={i} className="h-1" />

    return <div key={i}>{rendered}</div>
  })
}

// ── Animated typing indicator ─────────────────────────────────────────────────
const TypingDots = () => (
  <div className="flex gap-1 py-1 px-1">
    {[0, 150, 300].map((delay, i) => (
      <span
        key={i}
        className="w-2 h-2 bg-stone-400 rounded-full animate-bounce"
        style={{ animationDelay: `${delay}ms` }}
      />
    ))}
  </div>
)

// ── Derive human-readable page context from the current URL ──────────────────
const getPageContext = (pathname, params) => {
  if (pathname === '/dashboard') return { page: 'Dashboard', tripId: null }
  if (pathname === '/trips') return { page: 'My Trips list', tripId: null }
  if (pathname.match(/^\/trips\/\d+\/budget/))
    return { page: 'Trip budget breakdown', tripId: params.id || null }
  if (pathname.match(/^\/trips\/\d+\/itinerary/))
    return { page: 'Itinerary builder', tripId: params.id || null }
  if (pathname.match(/^\/trips\/\d+/))
    return { page: 'Trip detail page', tripId: params.id || null }
  if (pathname === '/trips/create') return { page: 'Creating a new trip', tripId: null }
  if (pathname.match(/^\/cities\/\d+/)) return { page: 'City detail page', tripId: null }
  if (pathname === '/cities') return { page: 'City search', tripId: null }
  if (pathname === '/activities') return { page: 'Activity search', tripId: null }
  if (pathname === '/community') return { page: 'Community feed', tripId: null }
  if (pathname.match(/^\/community\/posts/))
    return { page: 'Reading a community post', tripId: null }
  return { page: 'Traveloop app', tripId: null }
}

// ── Contextual quick-chip suggestions ────────────────────────────────────────
const getQuickChips = (page) => {
  if (page.includes('Trip detail') || page.includes('budget') || page.includes('Itinerary'))
    return [
      '🎯 Suggest activities',
      '💼 What to pack',
      '💰 Budget tips',
      '📅 Optimize my itinerary',
    ]
  if (page.includes('City'))
    return ['🏛️ Top attractions', '🍜 Best food spots', '💡 Local tips', '🌤️ Best time to visit']
  if (page.includes('Community'))
    return [
      '✍️ What should I post',
      '🌍 Popular destinations',
      '💡 Travel tips to share',
      '❓ Ask a travel question',
    ]
  return ['🗺️ Plan a trip', '🌍 Where should I go', '💰 Budget tips', '🎒 Packing checklist']
}

// ── Main ChatBot component ────────────────────────────────────────────────────
export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [input, setInput] = useState('')
  const [showClear, setShowClear] = useState(false)

  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const location = useLocation()
  const params = useParams()
  const { user } = useAuth()
  const { messages, isTyping, sendMessage, clearChat } = useChat()

  const { page, tripId } = getPageContext(location.pathname, params)
  const chips = getQuickChips(page)
  const hasMessages = messages.length > 0

  // Auto-scroll to the latest message
  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isOpen, isMinimized])

  // Focus textarea when chat opens
  useEffect(() => {
    if (isOpen && !isMinimized) {
      setTimeout(() => inputRef.current?.focus(), 200)
    }
  }, [isOpen, isMinimized])

  const handleSend = useCallback(() => {
    if (!input.trim() || isTyping) return
    sendMessage(input, { currentPage: page, activeTripId: tripId })
    setInput('')
    // Reset textarea height
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
    }
  }, [input, isTyping, sendMessage, page, tripId])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleChip = (chip) => {
    sendMessage(chip, { currentPage: page, activeTripId: tripId })
  }

  const handleClear = () => {
    clearChat()
    setShowClear(false)
  }

  const handleToggle = () => {
    setIsOpen((o) => !o)
    setIsMinimized(false)
  }

  // Don't render if user is not authenticated
  if (!user) return null

  return (
    <>
      {/* ── Chat Window ─────────────────────────────────────────────────────── */}
      <div
        className={cn(
          'fixed bottom-24 right-6 z-50',
          'w-[380px] bg-white rounded-2xl',
          'shadow-2xl shadow-stone-900/15',
          'border border-stone-200',
          'flex flex-col overflow-hidden',
          'transition-all duration-300 ease-out',
          'origin-bottom-right',
          isOpen && !isMinimized
            ? 'opacity-100 scale-100 translate-y-0 h-[520px]'
            : isOpen && isMinimized
              ? 'opacity-100 scale-100 translate-y-0 h-auto'
              : 'opacity-0 scale-95 translate-y-4 pointer-events-none h-[520px]',
        )}
      >
        {/* ── Header ── */}
        <div className="bg-[#2d6a4f] px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-base shrink-0">
              ✈️
            </div>
            <div>
              <p className="text-white font-semibold text-sm leading-tight">Traveloop AI</p>
              <p className="text-white/60 text-xs">
                {isTyping ? 'Typing...' : 'Always here to help'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Minimize */}
            <button
              onClick={() => setIsMinimized((m) => !m)}
              className="w-7 h-7 rounded-lg text-white/70 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
              aria-label={isMinimized ? 'Expand chat' : 'Minimize chat'}
            >
              <Minus size={14} />
            </button>
            {/* Clear */}
            <button
              onClick={() => setShowClear(true)}
              className="w-7 h-7 rounded-lg text-white/70 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
              aria-label="Clear conversation"
            >
              <RotateCcw size={14} />
            </button>
            {/* Close */}
            <button
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 rounded-lg text-white/70 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
              aria-label="Close chat"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* ── Clear confirmation banner ── */}
        {showClear && (
          <div className="bg-amber-50 border-b border-amber-100 px-4 py-3 flex items-center justify-between shrink-0">
            <p className="text-amber-800 text-xs font-medium">Clear all messages?</p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowClear(false)}
                className="text-xs text-stone-500 hover:text-stone-700 px-2 py-1 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleClear}
                className="text-xs text-white bg-amber-500 hover:bg-amber-600 px-3 py-1 rounded-lg transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* ── Body (hidden when minimized) ── */}
        {!isMinimized && (
          <>
            {/* Messages scroll area */}
            <div
              className="flex-1 overflow-y-auto p-4 scroll-smooth space-y-3"
              style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1c9b8 transparent' }}
            >
              {/* ── Welcome / empty state ── */}
              {!hasMessages && (
                <div className="flex flex-col items-center text-center mt-6 px-4">
                  <div className="text-4xl mb-3">✈️</div>
                  <p className="font-semibold text-stone-700 text-sm">
                    Hi {user?.name?.split(' ')[0]}! I'm your travel assistant.
                  </p>
                  <p className="text-stone-400 text-xs mt-1 leading-relaxed">
                    Ask me anything about trip planning, destinations, or budgets!
                  </p>
                  {/* Quick chip suggestions */}
                  <div className="flex flex-wrap gap-2 justify-center mt-4">
                    {chips.map((chip, i) => (
                      <button
                        key={i}
                        onClick={() => handleChip(chip)}
                        className="bg-stone-50 border border-stone-200 rounded-full px-3 py-1.5 text-xs text-stone-600 hover:bg-[#f0faf5] hover:border-[#2d6a4f] hover:text-[#2d6a4f] transition-all duration-200 cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Message list ── */}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn('flex gap-2', msg.role === 'user' ? 'justify-end' : 'justify-start')}
                >
                  {/* Assistant avatar */}
                  {msg.role === 'assistant' && (
                    <div className="w-7 h-7 rounded-full bg-green-50 border border-green-100 flex items-center justify-center text-sm shrink-0 mt-0.5">
                      ✈️
                    </div>
                  )}

                  <div
                    className={cn(
                      'max-w-[80%] rounded-2xl px-3.5 py-2.5',
                      'text-sm leading-relaxed',
                      msg.role === 'user'
                        ? 'bg-[#2d6a4f] text-white rounded-br-md'
                        : msg.isError
                          ? 'bg-red-50 border border-red-100 text-red-600 rounded-bl-md'
                          : 'bg-stone-50 border border-stone-100 text-stone-800 rounded-bl-md',
                    )}
                  >
                    {/* Show typing dots for empty streaming state, otherwise content */}
                    {msg.streaming && !msg.content ? (
                      <TypingDots />
                    ) : (
                      <div className="space-y-0.5">
                        {renderContent(msg.content)}
                        {/* Blinking cursor while streaming */}
                        {msg.streaming && msg.content && (
                          <span className="inline-block w-0.5 h-3.5 bg-stone-400 ml-0.5 animate-pulse align-middle" />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Scroll anchor */}
              <div ref={messagesEndRef} />
            </div>

            {/* ── Active trip context indicator ── */}
            {tripId && (
              <div className="px-4 py-2 border-t border-stone-100 shrink-0">
                <div className="bg-[#f0faf5] rounded-lg px-3 py-1.5 flex items-center gap-2">
                  <Plane size={12} className="text-[#2d6a4f] shrink-0" />
                  <span className="text-xs text-green-700 truncate">
                    Asking about your current trip
                  </span>
                </div>
              </div>
            )}

            {/* ── Input area ── */}
            <div className="border-t border-stone-100 p-3 bg-white shrink-0">
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isTyping}
                  placeholder="Ask me anything about travel..."
                  rows={1}
                  className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 resize-none min-h-10 max-h-32 focus:outline-none focus:ring-2 focus:ring-[#2d6a4f]/15 focus:border-[#2d6a4f] disabled:opacity-50 transition-all duration-200 leading-relaxed"
                  style={{ height: 'auto', overflowY: 'hidden' }}
                  onInput={(e) => {
                    e.target.style.height = 'auto'
                    e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px'
                    if (e.target.scrollHeight > 128) {
                      e.target.style.overflowY = 'auto'
                    }
                  }}
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className="w-10 h-10 rounded-xl shrink-0 bg-[#2d6a4f] disabled:bg-stone-200 hover:bg-[#1b4332] disabled:cursor-not-allowed flex items-center justify-center transition-all duration-200 active:scale-95"
                  aria-label="Send message"
                >
                  <SendHorizonal
                    size={18}
                    className={input.trim() && !isTyping ? 'text-white' : 'text-stone-400'}
                  />
                </button>
              </div>
              <p className="text-xs text-stone-300 mt-1.5 text-right">↵ send · ⇧↵ new line</p>
            </div>
          </>
        )}
      </div>

      {/* ── Floating Toggle Button ────────────────────────────────────────────── */}
      <button
        onClick={handleToggle}
        className={cn(
          'fixed bottom-6 right-6 z-50',
          'w-14 h-14 rounded-full',
          'bg-[#2d6a4f] text-white',
          'shadow-lg shadow-green-900/30',
          'hover:shadow-xl hover:shadow-green-900/40',
          'hover:scale-110 active:scale-95',
          'flex items-center justify-center',
          'transition-all duration-300',
          'focus:outline-none focus:ring-4 focus:ring-[#2d6a4f]/30',
        )}
        aria-label={isOpen ? 'Close chat' : 'Open Traveloop AI chat'}
      >
        <div className={cn('transition-all duration-300', isOpen ? 'rotate-90' : 'rotate-0')}>
          {isOpen ? <X size={22} /> : <MessageCircle size={22} />}
        </div>

        {/* Unread indicator — shown when closed and there are messages */}
        {!isOpen && hasMessages && (
          <span className="absolute top-1 right-1 w-3 h-3 rounded-full bg-[#e76f51] border-2 border-white animate-pulse" />
        )}
      </button>
    </>
  )
}
