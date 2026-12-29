import { defineField, defineType } from 'sanity'

const offer = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'object',
    fields: [
      defineField({ name: 'title', title: 'Title', type: 'string' }),
      defineField({
        name: 'meta',
        title: 'Meta line',
        type: 'string',
        description: 'e.g. "2–3 WEEKS · FIXED PRICE"',
      }),
      defineField({ name: 'text', title: 'Text', type: 'text', rows: 4 }),
    ],
  })

/** Singleton: the offers on the homepage ("Two ways in"). */
export const offers = defineType({
  name: 'offers',
  title: 'Offers',
  type: 'document',
  fields: [
    offer('sprint', 'Init Sprint'),
    offer('partnership', 'Venture Build Partnership'),
  ],
  preview: { prepare: () => ({ title: 'Offers' }) },
})
