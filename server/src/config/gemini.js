import { GoogleGenerativeAI } from '@google/generative-ai'

const DEFAULT_MODELS = ['gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-flash-latest']

export function resolveGeminiApiKey() {
  const raw = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || ''
  return String(raw).trim().replace(/^['"]|['"]$/g, '')
}

export function createGeminiClient() {
  const apiKey = resolveGeminiApiKey()
  if (!apiKey) {
    const err = new Error(
      'Gemini API key missing. Set GEMINI_API_KEY in server/.env (or GOOGLE_API_KEY) and restart server.',
    )
    err.statusCode = 503
    throw err
  }
  return new GoogleGenerativeAI(apiKey)
}

export function getModelCandidates() {
  const preferred = process.env.GEMINI_MODEL?.trim()
  if (!preferred) return DEFAULT_MODELS
  return [preferred, ...DEFAULT_MODELS.filter((m) => m !== preferred)]
}
