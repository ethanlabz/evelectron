import { config, fields, collection } from '@keystatic/core';

export default config({
  storage:
    process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'local'
      ? { kind: 'local' }
      : {
          kind: 'github',
          repo: {
            owner: 'dorukaysor',
            name: 'evelectron',
          },
        },
  collections: {
    docs: collection({
      label: 'Docs',
      path: 'content/docs/**',
      slugField: 'title',
      format: { contentField: 'content' },
      entryLayout: 'content',
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        description: fields.text({ label: 'Description', multiline: true }),
        icon: fields.text({ label: 'Icon' }),
        full: fields.checkbox({ label: 'Full' }),
        content: fields.mdx({
          label: 'Content',
          extension: 'mdx',
        }),
      },
    }),
  },
});
