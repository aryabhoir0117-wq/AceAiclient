import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, Link, RouterProvider, useOutletContext } from 'react-router'
import Landing from './app/Landing'
import { Auth, Dashboard, HistoryPage, Profile, Start, Workspace } from './app/Workspace'
import { Evaluation, InterviewRoom, Results } from './app/Interview'
import { Brand, Heading, primary } from './app/ui'

const client = new QueryClient({ defaultOptions: { queries: { staleTime: 20_000, retry: false } } })
document.documentElement.dataset.theme = localStorage.getItem('ace-theme') || 'light'
function Account() { const { logout } = useOutletContext<{logout: () => void}>(); return <Profile logout={logout} /> }
const router = createBrowserRouter([
  { path: '/', Component: Landing },
  { path: '/login', element: <Auth key="login" /> },
  { path: '/register', element: <Auth key="register" register /> },
  { path: '/app', Component: Workspace, children: [
    { index: true, Component: Dashboard },
    { path: 'start', Component: Start },
    { path: 'history', Component: HistoryPage },
    { path: 'profile', Component: Account },
    { path: 'interview/:id', Component: InterviewRoom },
    { path: 'interview/:id/evaluate', Component: Evaluation },
    { path: 'interview/:id/results', Component: Results },
  ] },
  { path: '*', element: <main className="mx-auto max-w-xl px-5 py-16"><Brand /><div className="mt-10"><Heading eyebrow="404 / PAGE NOT FOUND" title="That page isn’t here." /><Link to="/" className={primary}>Back to home</Link></div></main> },
])
export default function App() { return <QueryClientProvider client={client}><RouterProvider router={router} /></QueryClientProvider> }
