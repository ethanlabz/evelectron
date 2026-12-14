import { config, fields, collection } from '@keystatic/core';
import { wrapper, inline, mark } from '@keystatic/core/content-components';
import { Link2 } from 'lucide-react';

export default config({
  storage:
    process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'local'
      ? { kind: 'local' }
      : {
          kind: 'github',
          repo: {
            owner: 'ethanlabz',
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
          components: {
            Callout: wrapper({
              label: 'Callout',
              schema: {
                type: fields.select({
                  label: 'Type',
                  options: [
                    { label: 'Info', value: 'info' },
                    { label: 'Note', value: 'note' },
                    { label: 'None', value: 'none' },
                    { label: 'Warn', value: 'warn' },
                    { label: 'Warning', value: 'warning' },
                    { label: 'Error', value: 'error' },
                    { label: 'Success', value: 'success' },
                    { label: 'Idea', value: 'idea' },
                  ],
                  defaultValue: 'info',
                }),
                title: fields.text({ label: 'Title' }),
              },
            }),
            Button: mark({
              label: 'Button',
              icon: <Link2 />,
              tag: 'a',
              schema: {
                href: fields.text({ label: 'Link' }),
                variant: fields.select({
                  label: 'Variant',
                  options: [
                    { label: 'Default', value: 'default' },
                    { label: 'Primary', value: 'primary' },
                    { label: 'Outline', value: 'outline' },
                    { label: 'Ghost', value: 'ghost' },
                    { label: 'Secondary', value: 'secondary' },
                  ],
                  defaultValue: 'default',
                }),
              },
            }),
            ChevronRightIcon: inline({
              label: 'Chevron Right Icon',
              schema: {},
            }),
          },
        }),
      },
    }),
  },
});
