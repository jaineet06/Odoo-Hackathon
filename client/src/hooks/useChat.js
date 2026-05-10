import { useState, useCallback, useEffect } from 'react'
import { toast } from 'react-hot-toast'

const SESSION_KEY = 'traveloop_chat'
const MAX_MESSAGES = 20

function normalizeApiBase(url) {
  const trimmed = (url || '').trim().replace(/\/+$/, '')
  if (!trimmed) return 'http://localhost:3000/api'
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`
}

export const useChat = () => {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [isTyping, setIsTyping] = useState(false)
  const [error, setError] = useState(null)

  // Persist to sessionStorage whenever messages change
  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages.slice(-MAX_MESSAGES)))
    } catch (e) {
      console.error('Session storage error:', e)
    }
  }, [messages])

  const sendMessage = useCallback(
    async (userContent, context = {}) => {
      if (!userContent.trim() || isTyping) return

      const userMsg = {
        id: Date.now().toString(),
        role: 'user',
        content: userContent.trim(),
        timestamp: new Date().toISOString(),
      }

      const streamingId = 'streaming-' + Date.now()
      const streamingMsg = {
        id: streamingId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toISOString(),
        streaming: true,
      }

      setMessages((prev) => [...prev, userMsg, streamingMsg].slice(-MAX_MESSAGES))
      setIsTyping(true)
      setError(null)

      try {
        const token = localStorage.getItem('token')
        if (!token) throw new Error('Not authenticated')

        // Build messages array for API — exclude the streaming placeholder
        const apiMessages = [...messages, userMsg].slice(-10).map((m) => ({
          role: m.role,
          content: m.content,
        }))

        const baseURL = normalizeApiBase(import.meta.env.VITE_API_URL)

        const response = await fetch(`${baseURL}/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ messages: apiMessages, context }),
        })

        if (!response.ok) {
          const err = await response.json().catch(() => ({}))
          throw new Error(err.message || 'Chat request failed')
        }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let fullContent = ''

        // eslint-disable-next-line no-constant-condition
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split('\n')

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            const data = line.slice(6).trim()
            if (data === '[DONE]') break

            try {
              const parsed = JSON.parse(data)
              if (parsed.error) throw new Error(parsed.error)
              if (parsed.text) {
                fullContent += parsed.text
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === streamingId ? { ...m, content: fullContent } : m,
                  ),
                )
              }
            } catch (parseErr) {
              // Silently ignore partial JSON from chunked decoding
              if (!parseErr.message?.includes('JSON')) {
                console.warn('Parse error:', parseErr)
              }
            }
          }
        }

        // Finalize the streaming message
        setMessages((prev) =>
          prev.map((m) =>
            m.id === streamingId
              ? {
                  ...m,
                  id: 'final-' + Date.now(),
                  content: fullContent || 'Sorry, I received an empty response.',
                  streaming: false,
                }
              : m,
          ),
        )
      } catch (err) {
        console.error('Chat error:', err)
        setError(err.message)
        setMessages((prev) =>
          prev.map((m) =>
            m.id === streamingId
              ? {
                  ...m,
                  id: 'error-' + Date.now(),
                  content: '⚠️ ' + (err.message || 'Something went wrong. Please try again.'),
                  streaming: false,
                  isError: true,
                }
              : m,
          ),
        )
        toast.error('Chat unavailable. Please try again.')
      } finally {
        setIsTyping(false)
      }
    },
    [messages, isTyping],
  )

  const clearChat = useCallback(() => {
    setMessages([])
    setError(null)
    sessionStorage.removeItem(SESSION_KEY)
  }, [])

  return { messages, isTyping, error, sendMessage, clearChat }
}
