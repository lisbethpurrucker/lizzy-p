import type { SchemaTypeDefinition } from 'sanity'
import { siteSettings } from './siteSettings'
import { substackSettings } from './substackSettings'
import { speakingSettings } from './speakingSettings'
import { category } from './category'
import { project } from './project'
import { ommEntry } from './ommEntry'
import { socialLink } from './socialLink'
import { offers } from './offers'
import { method } from './method'
import { talk } from './talk'

export const schemaTypes: SchemaTypeDefinition[] = [
  // Singletons
  siteSettings,
  substackSettings,
  speakingSettings,
  offers,
  method,
  // Collections
  category,
  project,
  ommEntry,
  socialLink,
  talk,
]
