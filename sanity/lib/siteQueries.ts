import { groq } from 'next-sanity'
import type { PortableTextBlock } from '@portabletext/react'
import { client, isConfigured } from './client'

/*
 * Queries for the redesigned pages (app/(site)). Every page keeps its design
 * placeholders as a fallback, so an empty field or a Sanity outage never breaks it.
 */

/** Fetch, or null when Sanity isn't configured or the request fails. */
export async function fetchSite<T>(query: string, params: Record<string, unknown> = {}): Promise<T | null> {
  if (!isConfigured) return null
  try {
    return await client.fetch<T>(query, params)
  } catch {
    return null
  }
}

/** alpha: the file has transparency (e.g. a device mockup), so it's shown whole, not cropped. */
export type SanityImage = { url: string; w: number; h: number; lqip?: string; alpha?: boolean } | null
const image = (field: string) =>
  `"${field}": ${field}{ "url": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height, "lqip": asset->metadata.lqip, "alpha": asset->metadata.hasAlpha }`

// ─── Homepage ────────────────────────────────────────────────────────────────

export type WorkCard = { title: string; slug: string; outcomeLine?: string; cover: SanityImage }
export type Offer = { title?: string; meta?: string; text?: string }
export type HomeData = {
  work: WorkCard[]
  offers: { sprint?: Offer; partnership?: Offer; addOns?: string[] } | null
  method: { heading?: string; phases?: { title: string; text?: string; highlight?: boolean }[] } | null
  about: { aboutHeading?: string; aboutBody?: PortableTextBlock[]; aboutPortrait: SanityImage } | null
}

export const homeQuery = groq`{
  "work": *[_type == "project" && projectType == "full" && featured == true && defined(slug.current)] | order(order asc) {
    title, "slug": slug.current, outcomeLine, ${image('coverImage')}
  }[0...6]{ title, slug, outcomeLine, "cover": coverImage },
  "offers": *[_type == "offers"][0]{ sprint, partnership, addOns },
  "method": *[_type == "method"][0]{ heading, phases[]{ title, text, highlight } },
  "about": *[_type == "siteSettings"][0]{ aboutHeading, aboutBody, ${image('aboutPortrait')} }
}`

// ─── Case study ──────────────────────────────────────────────────────────────

export type CaseStudy = {
  title: string
  slug: string
  tagline?: string
  role?: string
  yearStart?: string
  yearEnd?: string
  outcomeLine?: string
  metrics?: { value?: string; label?: string }[]
  founderQuote?: { quote?: string; name?: string; role?: string }
  isInitiaClient?: boolean
  externalLink?: string
  tags?: string[]
  cover: SanityImage
  gallery?: NonNullable<SanityImage>[]
  startingPoint?: PortableTextBlock[]
  decisions?: PortableTextBlock[]
  whatIBuilt?: PortableTextBlock[]
  result?: PortableTextBlock[]
  release?: PortableTextBlock[]
  /** Older write-up fields, shown when the case-study sections are still empty */
  theWhy?: PortableTextBlock[]
  theHow?: PortableTextBlock[]
  whatILearned?: PortableTextBlock[]
}

export const caseStudyQuery = groq`*[_type == "project" && projectType == "full" && slug.current == $slug][0]{
  title, "slug": slug.current, tagline, role, yearStart, yearEnd, outcomeLine, metrics, founderQuote,
  isInitiaClient, externalLink, tags, ${image('coverImage')},
  "gallery": gallery[]{ "url": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height, "alpha": asset->metadata.hasAlpha },
  startingPoint, decisions, whatIBuilt, result, release, theWhy, theHow, whatILearned
}{ ..., "cover": coverImage }`

export const caseStudySlugsQuery = groq`*[_type == "project" && projectType == "full" && featured == true && defined(slug.current)].slug.current`

// ─── Film ────────────────────────────────────────────────────────────────────

export type FilmProject = {
  _id: string
  title: string
  place?: string
  year?: number
  filmStock?: string
  filmTag?: 'people' | 'places' | 'life'
  photos: (NonNullable<SanityImage>)[]
}

/** Each Documenting (gallery) project: its cover plus any gallery images. */
export const filmQuery = groq`*[_type == "project" && projectType == "gallery"] | order(order asc) {
  _id, title, place, year, filmStock, filmTag,
  "photos": array::compact([
    coverImage{ "url": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height, "lqip": asset->metadata.lqip }
  ] + coalesce(gallery[]{ "url": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height, "lqip": asset->metadata.lqip }, []))[defined(url)]
}`

// ─── Notes ───────────────────────────────────────────────────────────────────

export type NoteEntry = {
  _id: string
  entryType: 'image' | 'quote' | 'sketch' | 'link' | 'video' | 'audio'
  publishedAt: string
  tag?: string
  caption?: string
  quoteText?: string
  attribution?: string
  url?: string
  linkTitle?: string
  linkDescription?: string
  videoUrl?: string
  image: SanityImage
}

export const notesQuery = groq`*[_type == "ommEntry"] | order(publishedAt desc)[0...60]{
  _id, entryType, publishedAt, tag, caption, quoteText, attribution, url, linkTitle, linkDescription, videoUrl,
  "image": coalesce(image, linkImage){ "url": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height }
}`

// ─── Play ────────────────────────────────────────────────────────────────────

export type PlayData = {
  studio: { title: string; studioMission?: string; studioPartner?: string; externalLink?: string; cover: SanityImage } | null
  experiments: {
    _id: string
    title: string
    slug?: string
    categorySlug?: string
    shortDescription?: string
    experimentKind?: string
    cover: SanityImage
  }[]
}

export const playQuery = groq`{
  "studio": *[_type == "project" && projectType == "studio"] | order(coalesce(featured, false) desc, order asc)[0]{
    title, studioMission, studioPartner, externalLink, ${image('coverImage')}
  }{ ..., "cover": coverImage },
  "experiments": *[_type == "project" && projectType == "video" && (defined(experimentKind) || category->slug.current in ["creating", "animating"])] | order(order asc){
    _id, title, "slug": slug.current, "categorySlug": category->slug.current, shortDescription,
    "experimentKind": coalesce(experimentKind, category->slug.current),
    // No cover set? Use the first gallery image.
    "cover": coalesce(coverImage, gallery[0]){ "url": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height, "lqip": asset->metadata.lqip, "alpha": asset->metadata.hasAlpha }
  }
}`

// ─── /words ──────────────────────────────────────────────────────────────────

export type Talk = { _id: string; title: string; description?: string; kind?: string; event?: string; city?: string; date?: string; link?: string }
export type WordsData = {
  substack: { name?: string; rssUrl?: string; additionalRssUrls?: string[]; filterAuthor?: string } | null
  speaking: { intro?: string; ctaText?: string; ctaEmail?: string } | null
  email?: string
  talks: Talk[]
}

export const wordsQuery = groq`{
  "substack": *[_type == "substackSettings"][0]{ name, rssUrl, additionalRssUrls, filterAuthor },
  "speaking": *[_type == "speakingSettings"][0]{ intro, ctaText, ctaEmail },
  "email": *[_type == "siteSettings"][0].email,
  "talks": *[_type == "talk"] | order(date desc) { _id, title, description, kind, event, city, date, link }
}`

// ─── /about ──────────────────────────────────────────────────────────────────

export type AboutData = {
  portrait: SanityImage
  cvUrl?: string
  linkedin?: string
  instagram?: string
}

export const aboutQuery = groq`{
  "portrait": *[_type == "siteSettings"][0].aboutPortrait{ "url": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height, "lqip": asset->metadata.lqip },
  "cvUrl": *[_type == "siteSettings"][0].cv.asset->url,
  "linkedin": *[_type == "socialLink" && lower(label) == "linkedin"][0].url,
  "instagram": *[_type == "socialLink" && lower(label) == "instagram"][0].url
}`

// ─── Footer ──────────────────────────────────────────────────────────────────

export type Socials = { linkedin?: string; instagram?: string }

export const socialsQuery = groq`{
  "linkedin": *[_type == "socialLink" && lower(label) == "linkedin"][0].url,
  "instagram": *[_type == "socialLink" && lower(label) == "instagram"][0].url
}`
