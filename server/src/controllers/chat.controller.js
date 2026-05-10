import { createGeminiClient, getModelCandidates } from '../config/gemini.js'
import { prisma } from '../config/db.js'
import { sendError } from '../utils/response.js'

export const chat = async (req, res) => {
  try {
    const { messages, context } = req.body
    // req.user is set by authenticate middleware with shape { id, name, ... }
    const userId = req.user.id

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return sendError(res, 'Messages are required', 400)
    }

    // ── Fetch user context from DB ──────────────────────────────────────────
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, location: true, city: true },
    })

    const upcomingTrips = await prisma.trip.findMany({
      where: {
        userId,
        endDate: { gte: new Date() },
      },
      take: 3,
      orderBy: { startDate: 'asc' },
      include: {
        stops: {
          include: { city: true },
          orderBy: { order: 'asc' },
        },
      },
    })

    let activeTrip = null
    if (context?.activeTripId) {
      activeTrip = await prisma.trip.findFirst({
        where: { id: parseInt(context.activeTripId), userId },
        include: {
          stops: {
            include: {
              city: true,
              activities: {
                include: { activity: true },
              },
            },
            orderBy: { order: 'asc' },
          },
          packingItems: true,
        },
      })
    }

    const formatDate = (date) =>
      new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })

    // ── Build system prompt ─────────────────────────────────────────────────
    const systemPrompt = `
You are Traveloop AI, a friendly and knowledgeable travel assistant integrated into the Traveloop travel planning app.

You are talking to: ${user?.name || 'traveler'}
${user?.location ? `Their location: ${user.location}` : ''}
${user?.city ? `Their city: ${user.city}` : ''}

${
  upcomingTrips.length > 0
    ? `Their upcoming trips:
${upcomingTrips
  .map(
    (t) => `
- "${t.name}": ${formatDate(t.startDate)} → ${formatDate(t.endDate)}
  Cities: ${t.stops.map((s) => s.city.name).join(' → ')}
`,
  )
  .join('')}`
    : 'They have no upcoming trips planned yet.'
}

${
  activeTrip
    ? `They are currently viewing trip: "${activeTrip.name}"
Route: ${activeTrip.stops.map((s) => s.city.name).join(' → ')}
Dates: ${formatDate(activeTrip.startDate)} → ${formatDate(activeTrip.endDate)}
Activities planned: ${
        activeTrip.stops
          .flatMap((s) => s.activities.map((a) => a.activity.name))
          .join(', ') || 'none yet'
      }
Packing: ${activeTrip.packingItems.length} items, ${
        activeTrip.packingItems.filter((i) => i.isPacked).length
      } packed`
    : ''
}

Current page: ${context?.currentPage || 'Unknown'}

Your capabilities:
- Help plan multi-city itineraries
- Suggest activities for any city
- Give budget estimates and travel tips
- Create packing list suggestions
- Answer destination questions
- Give visa, weather, culture advice
- Help optimize trip logistics

Your personality:
- Friendly, warm, enthusiastic about travel ✈️
- Concise (under 150 words unless detail is requested)
- Use travel emojis occasionally 🗺️ 🌍 🏝️
- Address user by first name occasionally
- Give specific actionable advice

Formatting rules:
- Use bullet points for lists (start with -)
- Bold key info with **text**
- Keep paragraphs to 2-3 lines max
- For itineraries: "Day 1: City — Activity1, Activity2"

NEVER invent specific prices — give ranges only.
NEVER claim to book anything — advisory only.
If asked something unrelated to travel, politely redirect to travel topics.
`.trim()

    // ── Convert messages to Gemini format ───────────────────────────────────
    // Take last 10 messages; history = all except the last user message
    const allMessages = messages.slice(-10)
    const lastMessage = allMessages[allMessages.length - 1]

    // Build history, ensuring it alternates user/model (Gemini requirement)
    const rawHistory = allMessages.slice(0, -1).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content || ' ' }],
    }))
    // Drop leading model messages and deduplicate consecutive same-role entries
    const history = []
    for (const msg of rawHistory) {
      if (history.length === 0 && msg.role === 'model') continue
      if (history.length > 0 && history[history.length - 1].role === msg.role) continue
      history.push(msg)
    }

    // ── Start streaming SSE response ────────────────────────────────────────
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')
    res.setHeader('X-Accel-Buffering', 'no')
    res.flushHeaders()

    const genAI = createGeminiClient()
    const modelCandidates = getModelCandidates()

    let result = null
    let firstModelError = null
    let lastModelError = null

    for (const modelName of modelCandidates) {
      try {
        // systemInstruction must be passed to getGenerativeModel() in SDK v0.24
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction: systemPrompt,
          generationConfig: {
            maxOutputTokens: 1024,
            temperature: 0.7,
            topP: 0.9,
          },
        })

        const chatSession = model.startChat({ history })
        result = await chatSession.sendMessageStream(lastMessage.content)
        break
      } catch (err) {
        if (!firstModelError) firstModelError = err
        lastModelError = err
      }
    }

    if (!result) {
      // Prefer the first failure (often the real cause, e.g. quota/auth),
      // instead of a later fallback error that can be misleading.
      throw firstModelError || lastModelError || new Error('Gemini model initialization failed')
    }

    for await (const chunk of result.stream) {
      const text = chunk.text()
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`)
      }
    }

    res.write('data: [DONE]\n\n')
    res.end()
  } catch (error) {
    console.error('Chat error:', error)
    const status = error?.status || error?.statusCode || error?.response?.status
    if (status === 401 || status === 403) {
      const details = error?.message || 'Invalid key or blocked model.'
      if (!res.headersSent) {
        return sendError(res, `Gemini auth failed: ${details}`, 502)
      }
    }
    if (!res.headersSent) {
      return sendError(res, 'Chat service unavailable. Please try again.', 500)
    }
    try {
      res.write(
        `data: ${JSON.stringify({ error: 'Something went wrong. Please try again.' })}\n\n`,
      )
      res.write('data: [DONE]\n\n')
      res.end()
    } catch (e) {
      console.error('Stream end error:', e)
    }
  }
}
