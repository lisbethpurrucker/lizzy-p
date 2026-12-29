import { defineField, defineType } from 'sanity'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fieldsets: [{ name: 'about', title: 'About', options: { collapsible: true, collapsed: false } }],
  fields: [
    defineField({
      name: 'email',
      title: 'Contact Email',
      type: 'string',
    }),
    defineField({
      name: 'aboutHeading',
      title: 'Heading (homepage)',
      type: 'string',
      initialValue: 'Builder. Teacher. Creative technologist.',
      fieldset: 'about',
    }),
    defineField({
      name: 'aboutBody',
      title: 'Text (homepage)',
      type: 'array',
      of: [{ type: 'block' }],
      fieldset: 'about',
    }),
    defineField({
      name: 'aboutPortrait',
      title: 'Portrait (homepage and /about)',
      type: 'image',
      options: { hotspot: true },
      fieldset: 'about',
    }),
    defineField({
      name: 'cv',
      title: 'CV / Résumé (PDF)',
      type: 'file',
      description: 'Upload a PDF. Shown as a download on /about.',
      options: { accept: '.pdf,application/pdf' },
    }),
  ],
})
