import 'server-only'

/*
 * Essays from Substack RSS feeds, fetched by the server (visitors' browsers never
 * talk to Substack) and cached for an hour.
 */

export type Essay = {
  title: string
  subtitle: string
  link: string
  date: Date
  image?: string
  excerpt: string
  minutes: number
  publication: string
  publicationUrl: string
}

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&') // last, so "&amp;lt;" stays "&lt;"
    .trim()

const tag = (xml: string, name: string) => {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`))
  return m ? decode(m[1]) : ''
}

const plain = (html: string) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()

function excerptOf(html: string, max = 230) {
  const first = html.match(/<p[^>]*>([\s\S]*?)<\/p>/)
  const text = plain(first ? first[1] : html)
  return text.length > max ? text.slice(0, max).replace(/\s+\S*$/, '') + '…' : text
}

async function fetchFeed(url: string, author?: string): Promise<Essay[]> {
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const xml = await res.text()
    const channel = xml.split('<item>')[0]
    const publication = tag(channel, 'title')
    const publicationUrl = tag(channel, 'link')
    const items = xml.split('<item>').slice(1).map((s) => s.split('</item>')[0])
    return items
      .filter((it) => !author || tag(it, 'dc:creator').toLowerCase().includes(author.toLowerCase()))
      .map((it) => {
        const content = tag(it, 'content:encoded')
        const words = plain(content).split(' ').length
        return {
          title: tag(it, 'title'),
          subtitle: tag(it, 'description'),
          link: tag(it, 'link'),
          date: new Date(tag(it, 'pubDate')),
          image: it.match(/<enclosure[^>]*url="([^"]+)"[^>]*type="image/)?.[1],
          excerpt: excerptOf(content),
          minutes: Math.max(1, Math.round(words / 230)),
          publication,
          publicationUrl,
        }
      })
      .filter((e) => e.title && e.link && !Number.isNaN(e.date.getTime()))
  } catch {
    return []
  }
}

/** All essays by the author across the given feeds, newest first, without duplicates. */
export async function fetchEssays(urls: string[], author?: string): Promise<Essay[]> {
  const all = (await Promise.all(urls.map((u) => fetchFeed(u, author)))).flat()
  const seen = new Set<string>()
  return all
    .filter((e) => (seen.has(e.link) ? false : (seen.add(e.link), true)))
    .sort((a, b) => b.date.getTime() - a.date.getTime())
}
