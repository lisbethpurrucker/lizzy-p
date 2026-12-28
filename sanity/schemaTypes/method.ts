import { defineField, defineType } from 'sanity'

/** Singleton: the Initia Method on the homepage (5 phases). */
export const method = defineType({
  name: 'method',
  title: 'Method',
  type: 'document',
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      initialValue: 'Every product begins with an initiation.',
    }),
    defineField({
      name: 'phases',
      title: 'Phases',
      type: 'array',
      validation: (Rule) => Rule.max(5),
      of: [
        {
          type: 'object',
          name: 'phase',
          fields: [
            defineField({ name: 'title', title: 'Title', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'text', title: 'Text', type: 'text', rows: 2 }),
            defineField({
              name: 'highlight',
              title: 'Highlight',
              type: 'boolean',
              initialValue: false,
              description: 'Shown in the accent colour (the Release).',
            }),
          ],
          preview: { select: { title: 'title', subtitle: 'text' } },
        },
      ],
    }),
  ],
  preview: { prepare: () => ({ title: 'Method' }) },
})
