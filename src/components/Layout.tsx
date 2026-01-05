import type { PropsWithChildren } from 'react'
import { Link } from 'react-router-dom'

export const Layout = ({ children }: PropsWithChildren) => (
  <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
    <header className="bg-white shadow">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="text-lg font-bold text-primary">
          Game of Life
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium text-slate-600">
          <Link to="/" className="transition hover:text-primary">
            Create Board
          </Link>
        </nav>
      </div>
    </header>
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8">
      {children}
    </main>
    <footer className="bg-white py-4 text-center text-xs text-slate-500">
      Conway&apos;s Game of Life – Rails API + React Client
    </footer>
  </div>
)
