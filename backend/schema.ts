
import { list } from '@keystone-6/core'
import { allowAll } from '@keystone-6/core/access'
import { text, select, integer, checkbox } from '@keystone-6/core/fields'
import { password } from '@keystone-6/core/fields'
import { timestamp } from '@keystone-6/core/fields'

export const lists = {
  User: list({
    access: allowAll,
    fields: {
      name: text({ validation: { isRequired: true } }),
      email: text({
        validation: { isRequired: true },
        isIndexed: 'unique',
      }),
      password: password({ validation: { isRequired: true } }),
      createdAt: timestamp({
        defaultValue: { kind: 'now' },
      }),
    },
  }),
  Skill: list({
    access: allowAll,
    fields: {
      name: text({ validation: { isRequired: true } }),

      iconSlug: text(),
      category: select({
        type: 'enum',
        options: [
          { label: 'Front End', value: 'frontend' },
          { label: 'Back End', value: 'backend' },
          { label: 'Tools', value: 'tools' },
          { label: 'Cloud', value: 'cloud' },
        ],
        validation: { isRequired: true },
      }),

      order: integer({ defaultValue: 0 }),
    },
  }),

  Trait: list({
    access: allowAll,
    fields: {
      title: text({ validation: { isRequired: true } }),
      description: text({
        validation: { isRequired: true },
        ui: { displayMode: 'textarea' },
      }),
      order: integer({ defaultValue: 0 }),
    },
  }),

  About: list({
    access: allowAll,
    fields: {
      title: text({ validation: { isRequired: true } }),
      description: text({
        validation: { isRequired: true },
        ui: { displayMode: 'textarea' },
      }),
    },
  }),
} satisfies import('./generated/keystone/types').Lists

