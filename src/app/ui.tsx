import { Activity, ArrowRight, Moon, Sun, AudioLines, FileText, MessageSquareText } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'

export const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#6858f5] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_2px_8px_#6253ed30] transition hover:bg-[#7869fb] active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-55'
export const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-panel px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-action hover:text-action active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50'
export const panel = 'rounded-xl border border-line bg-panel'
export const input = 'w-full rounded-lg border border-line bg-canvas px-3.5 py-3 text-sm text-ink placeholder:text-muted/75'

export function Brand({ dark = false }: { dark?: boolean }) {
  return <Link to="/" aria-label="ACEIntervuAI home" className={`inline-flex shrink-0 items-center gap-2.5 text-[20px] font-bold tracking-[-.055em] ${dark ? 'text-white' : 'text-ink'}`}>
    <span className="grid size-8 place-items-center rounded-[9px] bg-[#705bfa] text-white shadow-[inset_0_1px_1px_#ffffff55,0_3px_12px_#775bfa30]"><AudioLines size={20} strokeWidth={2.2} /></span>
    <span>ACEIntervu<span className={dark ? 'text-[#a99aff]' : 'text-action'}>AI</span></span>
  </Link>
}

export function ThemeToggle() {
  const [dark, setDark] = useState(() => localStorage.getItem('ace-theme') === 'dark')
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light' }, [dark])
  return <button type="button" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'} className="grid size-9 place-items-center rounded-lg border border-line text-muted transition hover:text-action" onClick={() => { localStorage.setItem('ace-theme', dark ? 'light' : 'dark'); setDark(!dark) }}>{dark ? <Sun size={16} /> : <Moon size={16} />}</button>
}

export function Action({ to, children }: { to: string; children: ReactNode }) { return <Link className={primary} to={to}>{children}<ArrowRight size={16} /></Link> }
export function Notice({ children }: { children: ReactNode }) { return <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/8 px-4 py-3 text-sm text-red-600 [color-scheme:inherit] dark:text-red-300">{children}</p> }
export function Heading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: ReactNode }) {
  return <header className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 font-mono text-xs font-medium tracking-[.13em] text-action uppercase">{eyebrow}</p><h1 className="text-3xl font-semibold tracking-[-.045em] sm:text-4xl">{title}</h1>{description && <p className="mt-2.5 max-w-xl text-sm leading-6 text-muted">{description}</p>}</div>{action}</header>
}
export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="grid justify-items-center px-5 py-12 text-center"><span className="mb-4 grid size-11 place-items-center rounded-xl bg-action/10 text-action"><Activity size={20} /></span><h3 className="font-semibold">{title}</h3>{children && <div className="mt-2 text-sm text-muted">{children}</div>}</div>
}
export function Skeleton() { return <div role="status" aria-label="Loading" className={`${panel} grid gap-4 p-6`} >{[72, 92, 58].map(n => <div key={n} className="h-4 animate-pulse rounded-md bg-line" style={{ width: `${n}%` }} />)}</div> }
export function Loader({ kind = 'button' }: { kind?: 'button' | 'scanner' | 'questions' | 'orbital' | 'brand' }) {
  if (kind === 'button' || kind === 'brand') return <span aria-hidden="true" className="inline-flex items-center gap-[3px]">{[0, 1, 2].map(i => <i key={i} className={`${kind === 'brand' ? 'h-5 w-1.5' : 'size-1'} animate-[breathe_1s_ease-in-out_infinite] rounded-full bg-current`} style={{ animationDelay: `${i * 130}ms` }} />)}</span>
  if (kind === 'scanner') return <div aria-hidden="true" className="relative grid size-24 place-items-center overflow-hidden rounded-2xl bg-action/8 text-action"><FileText size={58} strokeWidth={1} /><i className="absolute inset-x-4 top-6 h-0.5 animate-[scan_2s_ease-in-out_infinite] bg-action shadow-[0_0_12px_2px_#8878ff]" /></div>
  if (kind === 'questions') return <div aria-hidden="true" className="grid gap-2">{[0, 1, 2].map(i => <div key={i} className="flex w-32 animate-[breathe_2s_ease-in-out_infinite] items-center gap-2 rounded-md border border-action/25 bg-action/8 p-2 text-action" style={{ animationDelay: `${i * 230}ms` }}><MessageSquareText size={15} /><span className="h-1 w-14 rounded-full bg-action/35" /></div>)}</div>
  return <div aria-hidden="true" className="relative grid size-56 place-items-center"><div className="grid size-15 animate-[breathe_2.5s_ease-in-out_infinite] place-items-center rounded-2xl bg-[#7460ff] text-white shadow-[0_0_65px_8px_#7458fb99]"><AudioLines size={31} /></div>{[0, 1, 2, 3].map(i => <div key={i} className="pointer-events-none absolute inset-0 grid place-items-center" style={{ transform: `rotate(${i * 45}deg) scaleY(.42)` }}><div className="relative animate-[orbit_7s_linear_infinite] rounded-full border border-action/40" style={{ width: `${92 - i * 7}%`, aspectRatio: 1, animationDelay: `-${i * 1.3}s`, animationDirection: i % 2 ? 'reverse' : 'normal' }}><span className="absolute left-1/2 top-0 size-2 -translate-y-1/2 rounded-full bg-[#a99aff] shadow-[0_0_10px_#8c75ff]" /></div></div>)}</div>
}

export function band(score: number) { return score <= 20 ? 'Needs significant improvement' : score <= 40 ? 'Major knowledge gaps' : score <= 60 ? 'Developing' : score <= 80 ? 'Solid' : 'Excellent' }
export function scoreColor(score: number) { return score <= 40 ? '#f47083' : score <= 60 ? '#e7a646' : score <= 80 ? '#8b7bff' : '#45d6a4' }
export function ScoreRing({ score, small = false }: { score: number; small?: boolean }) {
  return <div className={`relative grid shrink-0 place-items-center ${small ? 'size-14' : 'size-36'}`} aria-label={`${score} out of 100`}><svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90"><circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" className="opacity-12" strokeWidth="6" /><circle cx="50" cy="50" r="44" pathLength="100" fill="none" stroke={scoreColor(score)} strokeWidth="6" strokeLinecap="round" strokeDasharray="100" strokeDashoffset={100 - Math.max(0, Math.min(100, score))} className="animate-[fill-score_1s_ease-out_both]" /></svg><div className="text-center" aria-hidden="true"><span className={`block font-semibold tabular-nums tracking-[-.06em] ${small ? 'text-xl' : 'text-5xl'}`}>{score}</span>{!small && <span className="text-xs opacity-65">out of 100</span>}</div></div>
}
