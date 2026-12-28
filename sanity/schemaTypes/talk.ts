import { defineField, defineType } from 'sanity'

/** A panel, talk, workshop, fireside chat or podcast, listed on /words under "past stages". */
export const talk = defineType({
  name: 'talk',
  title: 'Talk',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({
      name: 'kind',
      title: 'Format',
      type: 'string',
      options: {
        list: [
          { title: 'Panel', value: 'panel' },
          { title: 'Talk', value: 'talk' },
          { title: 'Workshop', value: 'workshop' },
          { title: 'Fireside chat', value: 'fireside' },
          { title: 'Podcast', value: 'podcast' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'talk',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      description: 'A sentence or two on what you talked about. Shown under the title on /words.',
      validation: (Rule) => Rule.max(280).warning('Keep it short: two sentences at most.'),
    }),
    defineField({ name: 'event', title: 'Event / host', type: 'string' }),
    defineField({ name: 'city', title: 'City', type: 'string' }),
    defineField({ name: 'date', title: 'Date', type: 'date' }),
    defineField({ name: 'link', title: 'Link', type: 'url', description: 'Recording, slides or event page.' }),
  ],
  orderings: [{ title: 'Newest first', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', event: 'event', date: 'date', kind: 'kind' },
    prepare: ({ title, event, date, kind }: { title?: string; event?: string; date?: string; kind?: string }) => ({
      title,
      subtitle: [kind?.toUpperCase(), event, date].filter(Boolean).join(' · '),
    }),
  },
})
