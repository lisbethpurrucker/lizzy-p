import type { Metadata } from 'next'
import LimmyAdvent from './LimmyAdvent'
import { gaegu, grandstander } from './fonts'

// Hidden route: not linked from anywhere, not indexed.
export const metadata: Metadata = {
  title: "Limmy's advent",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
}

export default function LimmyPage() {
  return <LimmyAdvent fontClassName={`${gaegu.variable} ${grandstander.variable}`} />
}
