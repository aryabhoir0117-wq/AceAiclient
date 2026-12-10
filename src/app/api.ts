const base = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/+$/, '')
const tokenKey = 'ace-session-token'
export const session = { token: () => sessionStorage.getItem(tokenKey), clear: () => sessionStorage.removeItem(tokenKey) }
export class ApiError extends Error { constructor(message: string, public status = 0) { super(message) } }
async function request(path: string, method = 'GET', body?: unknown): Promise<unknown> {
  if (!base) throw new ApiError('The interview service hasn’t been configured. Set VITE_API_BASE_URL to connect your backend.')
  const form = body instanceof FormData
  const headers = new Headers({ Accept: 'application/json' })
  if (body !== undefined && !form) headers.set('Content-Type', 'application/json')
  if (!path.startsWith('/auth/') && session.token()) headers.set('Authorization', `Bearer ${session.token()}`)
  let response: Response
  try { response = await fetch(`${base}${path}`, { method, headers, credentials: 'include', body: body === undefined ? undefined : form ? body : JSON.stringify(body) }) } catch { throw new ApiError('Couldn’t reach the interview service. Check your connection and try again.') }
  const data: unknown = await response.json().catch(() => undefined)
  if (!response.ok) throw new ApiError(str(object(data).message) || `Request failed (${response.status}). Please try again.`, response.status)
  return data
}
const object = (value: unknown): Record<string, unknown> => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
const str = (value: unknown) => typeof value === 'string' ? value : ''
const idOf = (value: unknown) => typeof value === 'number' ? String(value) : str(value)
const score = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100 ? value : undefined
const strings = (value: unknown) => Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : []
const unpack = (value: unknown) => object(value).data ?? value
function required(value: string, label: string) { if (!value) throw new ApiError(`The server didn’t return ${label} in a supported format.`); return value }
const path = (id: string) => `/interview/${encodeURIComponent(id)}`
export type Resume = { id: string; name: string; size: number }
export type Question = { id: string; text: string; answer: string }
export type Interview = { id: string; createdAt: string; resumeName: string; status: string; overallScore?: number; questions: Question[] }
export function inProgress(status: string) { return ['in_progress', 'pending', 'started', 'draft'].includes(status) }
export function completed(status: string) { return ['completed', 'evaluated'].includes(status) }
function readInterview(value: unknown): Interview {
  const v = object(value)
  return { id: required(idOf(v.id ?? v.interviewId), 'the interview ID'), createdAt: str(v.createdAt), resumeName: str(v.resumeName ?? object(v.resume).originalName ?? object(v.resume).name), status: required(str(v.status).toLowerCase().replace(/[ -]/g, '_'), 'the interview status'), overallScore: score(v.score ?? v.overallScore), questions: Array.isArray(v.questions) ? v.questions.map(item => { const q = object(item); const id = required(idOf(q.id ?? q.questionId), 'a question ID'); return { id, text: required(str(q.question ?? q.text), 'the question text'), answer: str(q.answer) || str(object(v.answers)[id]) } }) : [] }
}
export const api = {
  async auth(mode: 'login' | 'register', fields: { name?: string; email: string; password: string }) {
    const v = object(unpack(await request(`/auth/${mode}`, 'POST', mode === 'register' ? { fullName: fields.name, email: fields.email, password: fields.password } : { email: fields.email, password: fields.password })))
    const token = str(v.access_token ?? v.accessToken ?? v.token)
    session.clear()
    if (token) sessionStorage.setItem(tokenKey, token)
  },
  async google(credential: string) {
    const v = object(unpack(await request('/auth/google', 'POST', { credential })))
    const token = str(v.access_token)
    if (!token) throw new ApiError('Google sign-in did not return a session.')
    session.clear()
    sessionStorage.setItem(tokenKey, token)
  },
  async me() { const v = object(unpack(await request('/users/me'))); return { name: str(v.name ?? v.fullName), email: required(str(v.email), 'your email address') } },
  async upload(file: File): Promise<Resume> { const body = new FormData(); body.set('resume', file); const v = object(unpack(await request('/resume/upload', 'POST', body))); return { id: required(idOf(v.id ?? v.resumeId), 'the uploaded resume ID'), name: file.name, size: file.size } },
  async start(resumeId: string) { const v = object(unpack(await request('/interview/start', 'POST', { resumeId }))); return required(idOf(v.id ?? v.interviewId), 'the interview ID') },
  async interviews() { const v = unpack(await request('/interview')); const list = Array.isArray(v) ? v : object(v).items ?? object(v).interviews; if (!Array.isArray(list)) throw new ApiError('The server didn’t return the interview history in a supported format.'); return list.map(readInterview) },
  async interview(id: string) { return readInterview(unpack(await request(path(id)))) },
  answer: (id: string, questionId: string, answer: string) => request(`${path(id)}/answer`, 'POST', { questionId: Number(questionId), answer }),
  submit: (id: string) => request(`${path(id)}/submit`, 'POST'),
  evaluate: (id: string) => request(`${path(id)}/evaluate`, 'POST'),
  async result(id: string) {
    const v = object(unpack(await request(`${path(id)}/result`)))
    const overall = score(v.overallScore)
    if (overall === undefined) throw new ApiError('A valid overall evaluation score isn’t available yet.')
    return { overall, dimensions: [score(v.technicalScore), score(v.communicationScore), score(v.confidenceScore)], summary: str(v.summary), strengths: strings(v.strengths), weaknesses: strings(v.weaknesses), improvements: strings(v.improvements), questions: Array.isArray(v.perQuestion) ? v.perQuestion.map(item => { const q = object(item); return { id: idOf(q.questionId ?? q.id), question: str(q.question ?? q.text), answer: str(q.answer), score: score(q.score), comment: str(q.comment) } }) : [] }
  },
}
export const message = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Please try again.'
export const dateLabel = (date: string) => date && !Number.isNaN(Date.parse(date)) ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(date)) : 'Not available'