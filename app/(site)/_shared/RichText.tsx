import { PortableText, type PortableTextBlock, type PortableTextComponents } from '@portabletext/react'

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="m-0 text-[17px] leading-[1.65]">{children}</p>,
    h2: ({ children }) => <h3 className="m-0 font-code text-[22px] font-bold text-primary">{children}</h3>,
    h3: ({ children }) => <h4 className="m-0 font-code text-lg font-bold text-strong">{children}</h4>,
    blockquote: ({ children }) => (
      <blockquote className="m-0 border-l-2 border-accent pl-4 text-[17px] leading-[1.65] text-accent-fg">{children}</blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5 text-[17px] leading-[1.6]">{children}</ul>,
    number: ({ children }) => <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-5 text-[17px] leading-[1.6]">{children}</ol>,
  },
  marks: {
    strong: ({ children }) => <strong className="font-semibold text-strong">{children}</strong>,
    link: ({ children, value }) => {
      const href = typeof value?.href === 'string' ? value.href : '#'
      const external = /^https?:/.test(href)
      return (
        <a href={href} className="underline" {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {children}
        </a>
      )
    },
  },
}

/** Sanity rich text in the redesign's type styles. */
export default function RichText({ value, className }: { value?: PortableTextBlock[] | null; className?: string }) {
  if (!value?.length) return null
  return (
    <div className={className ?? 'flex flex-col gap-4'}>
      <PortableText value={value} components={components} />
    </div>
  )
}

export const hasText = (v?: PortableTextBlock[] | null) => Boolean(v?.length)
