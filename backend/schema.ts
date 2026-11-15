
import { list } from '@keystone-6/core'
import { allowAll } from '@keystone-6/core/access'
import { text, select, integer } from '@keystone-6/core/fields'
import { password } from '@keystone-6/core/fields'
import { timestamp } from '@keystone-6/core/fields'

// Only someone signed in to the Admin UI has a session.
const isSignedIn = ({ session }: { session?: unknown }) => Boolean(session)

// Public portfolio content: anyone can read it through GraphQL, but only a
// signed-in admin can change it.
const publicRead = {
  operation: {
    query: allowAll,
    create: isSignedIn,
    update: isSignedIn,
    delete: isSignedIn,
  },
}

// Empty, or a full https:// URL.
const optionalHttpsUrl = {
  match: {
    regex: /^(https:\/\/\S+)?$/,
    explanation: 'Must be a full https:// URL.',
  },
}

export const lists = {
  User: list({
    // Admin accounts are never exposed to the public API.
    access: {
      operation: {
        query: isSignedIn,
        create: isSignedIn,
        update: isSignedIn,
        delete: isSignedIn,
      },
    },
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
    access: publicRead,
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
    access: publicRead,
    fields: {
      title: text({ validation: { isRequired: true } }),
      description: text({
        validation: { isRequired: true },
        ui: { displayMode: 'textarea' },
      }),
      // One of the icons bundled in the frontend (see trait.constants.ts).
      icon: select({
        options: [
          { label: 'Gaming', value: 'gaming' },
          { label: 'Coffee', value: 'coffee' },
          { label: 'Running', value: 'running' },
          { label: 'Healthy lifestyle', value: 'healthy' },
        ],
      }),
      order: integer({ defaultValue: 0 }),
    },
  }),

  // The About page reads the first record.
  About: list({
    access: publicRead,
    ui: { labelField: 'name' },
    fields: {
      name: text({ validation: { isRequired: true } }),
      title: text({
        validation: { isRequired: true },
        ui: { label: 'Professional title' },
      }),
      description: text({
        validation: { isRequired: true },
        ui: { label: 'Biography', displayMode: 'textarea' },
      }),
    },
  }),

  // Public contact details for the Contact page and the footer (first record).
  // Sending messages is handled by /api/contact, not by Keystone.
  Contact: list({
    access: publicRead,
    fields: {
      intro: text({ ui: { displayMode: 'textarea' } }),
      email: text({ ui: { label: 'Public email' } }),
      linkedinUrl: text({ validation: optionalHttpsUrl, ui: { label: 'LinkedIn URL' } }),
      githubUrl: text({ validation: optionalHttpsUrl, ui: { label: 'GitHub URL' } }),
    },
  }),
} satisfies import('./generated/keystone/types').Lists
