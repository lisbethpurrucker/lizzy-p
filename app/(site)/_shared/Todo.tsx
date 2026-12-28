import { ui } from './ui'

/** A [bracketed] detail from the legal drafts that still has to be filled in or checked before launch. */
export default function Todo({ children }: { children: React.ReactNode }) {
  return <span className={ui.legal.todo}>[{children}]</span>
}
