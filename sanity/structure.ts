import type { StructureResolver } from 'sanity/structure'

/**
 * The Studio menu, laid out like the new site: one folder per page.
 * The old site's categories live under "Old site" at the bottom; the old
 * /universe pages still read them.
 */
export const structure: StructureResolver = async (S, context) => {
  const client = context.getClient({ apiVersion: '2024-01-01' })
  const categories: { _id: string; name: string }[] = await client.fetch(
    `*[_type == "category"] | order(order asc) { _id, name }`,
  )

  const projects = (id: string, title: string, filter: string) =>
    S.listItem()
      .id(id)
      .title(title)
      .child(
        S.documentList()
          .title(title)
          .schemaType('project')
          .filter(`_type == "project" && ${filter}`)
          .defaultOrdering([{ field: 'order', direction: 'asc' }]),
      )

  const singleton = (type: string, title: string) =>
    S.listItem().title(title).child(S.document().schemaType(type).documentId(type).title(title))

  return S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Site Settings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Site Settings')),
      S.listItem()
        .title('Homepage')
        .child(
          S.list()
            .title('Homepage')
            .items([singleton('offers', 'Offers'), singleton('method', 'Method'), singleton('faq', 'FAQ')]),
        ),
      S.divider(),

      // ─── One folder per page of the new site ─────────────────────
      projects('work', 'Work — case studies', 'projectType == "full"'),
      S.listItem()
        .id('play')
        .title('Play')
        .child(
          S.list()
            .title('Play')
            .items([
              projects('play-experiments', 'Experiments', 'projectType == "video"'),
              projects('play-studio', 'Studio Pilz', 'projectType == "studio"'),
              projects('play-film', 'Film', 'projectType == "gallery"'),
            ]),
        ),
      S.listItem()
        .title('Notes')
        .child(
          S.documentTypeList('ommEntry')
            .title('Notes')
            .defaultOrdering([{ field: 'publishedAt', direction: 'desc' }]),
        ),
      S.listItem()
        .title('Words')
        .child(
          S.list()
            .title('Words')
            .items([
              S.documentTypeListItem('talk').title('Talks'),
              singleton('speakingSettings', 'Speaking Settings'),
              singleton('substackSettings', 'Substack Settings'),
            ]),
        ),
      S.documentTypeListItem('socialLink').title('Social Links'),
      projects('no-type', '⚠ Projects without a type (not on the site)', '!defined(projectType)'),
      S.divider(),

      // ─── Old site ─────────────────────────────────────────────────
      S.listItem()
        .title('Old site (My Universe)')
        .child(
          S.list()
            .title('Old site')
            .items([
              S.documentTypeListItem('category').title('Categories'),
              ...categories.map((cat) =>
                S.listItem()
                  .title(cat.name)
                  .id(cat._id)
                  .child(
                    S.documentList()
                      .title(cat.name)
                      .schemaType('project')
                      .filter('_type == "project" && category._ref == $catId')
                      .params({ catId: cat._id })
                      .defaultOrdering([{ field: 'order', direction: 'asc' }]),
                  ),
              ),
            ]),
        ),
    ])
}
