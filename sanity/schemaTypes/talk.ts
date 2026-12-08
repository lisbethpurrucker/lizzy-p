import { defineField, defineType } from 'sanity'

/** A talk or workshop, listed on /words. */
export const talk = defineType({
  name: 'talk',
  title: 'Talk',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'event', title: 'Event', type: 'string' }),
    defineField({ name: 'city', title: 'City', type: 'string' }),
    defineField({ name: 'date', title: 'Date', type: 'date' }),
    defineField({ name: 'link', title: 'Link', type: 'url', description: 'Recording, slides or event page.' }),
  ],
  orderings: [{ title: 'Newest first', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', event: 'event', date: 'date' },
    prepare: ({ title, event, date }: { title?: string; event?: string; date?: string }) => ({
      title,
      subtitle: [event, date].filter(Boolean).join(' · '),
    }),
  },
})
