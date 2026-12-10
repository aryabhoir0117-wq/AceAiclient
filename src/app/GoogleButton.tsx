import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { api, message } from './api'

type Google = {
  accounts: { id: {
    initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void
    renderButton: (el: HTMLElement, o: Record<string, unknown>) => void
  } }
}

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined

export function GoogleButton() {
  const ref = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')
  const navigate = useNavigate(), client = useQueryClient()

  useEffect(() => {
    if (!clientId) return
    const start = () => {
      const g = (window as unknown as { google?: Google }).google
      if (!g || !ref.current) return
      g.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          try {
            await api.google(credential)
            client.clear()
            navigate('/app', { replace: true })
          } catch (e) { setError(message(e)) }
        },
      })
      g.accounts.id.renderButton(ref.current, { theme: 'outline', size: 'large', width: 390, text: 'continue_with' })
    }
    if ((window as unknown as { google?: Google }).google) { start(); return }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.onload = start
    document.head.appendChild(script)
  }, [client, navigate])

  if (!clientId) return null
  return (
    <div className="mt-7">
      <div ref={ref} className="flex justify-center" />
      {error && <p role="alert" className="mt-2 text-sm text-red-500">{error}</p>}
      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-current opacity-20" />or<span className="h-px flex-1 bg-current opacity-20" /></div>
    </div>
  )
}