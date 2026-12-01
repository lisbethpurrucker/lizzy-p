import { Gaegu, Grandstander } from 'next/font/google'

export const gaegu = Gaegu({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--limmy-head',
  display: 'swap',
})

export const grandstander = Grandstander({
  subsets: ['latin'],
  variable: '--limmy-body',
  display: 'swap',
})
