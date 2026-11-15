// Fills the About, Contact and Trait lists with the content the site showed
// before it was moved to Keystone. Each list is only seeded while it is
// empty: nothing is ever updated or deleted, so running it again is safe.
//
//   npm run seed
import { getContext } from '@keystone-6/core/context'
import config from './keystone'
import * as PrismaModule from './generated/prisma/client'

const about = {
  name: 'Jeramy Mairena',
  title: 'Full Stack Developer',
  description:
    "I believe being a good developer goes beyond writing code. For me, maintaining a healthy lifestyle, exercising, and enjoying a good cup of coffee are important parts of keeping my mind clear and finding balance in my daily life. I'm also a big anime fan, and I enjoy exploring other interests outside of technology.",
}

const contact = {
  intro: "Have a question or want to work together? Send me a message and I'll get back to you.",
  linkedinUrl: 'https://www.linkedin.com/in/jeramy-mairena/',
  githubUrl: 'https://github.com/Kinguxx18',
}

const traits = [
  {
    title: 'Gaming',
    description: 'Games inspire my eye for detail, interaction, and immersive experiences.',
    icon: 'gaming',
  },
  {
    title: 'Coffee',
    description: 'Coffee is part of my daily routine and keeps me energized while I learn and build.',
    icon: 'coffee',
  },
  {
    title: 'Running',
    description: 'Running helps me stay disciplined, clear my mind, and keep moving forward.',
    icon: 'running',
  },
  {
    title: 'Healthy Lifestyle',
    description:
      'I value maintaining a healthy lifestyle and finding balance between work, learning, and personal well-being.',
    icon: 'healthy',
  },
]

async function main() {
  const context = getContext(config, PrismaModule).sudo()

  if ((await context.db.About.count()) === 0) {
    await context.db.About.createOne({ data: about })
    console.log('Seeded About.')
  } else {
    console.log('About already has content. Skipped.')
  }

  if ((await context.db.Contact.count()) === 0) {
    await context.db.Contact.createOne({ data: contact })
    console.log('Seeded Contact.')
  } else {
    console.log('Contact already has content. Skipped.')
  }

  if ((await context.db.Trait.count()) === 0) {
    await context.db.Trait.createMany({
      data: traits.map((trait, index) => ({ ...trait, order: index + 1 })),
    })
    console.log(`Seeded ${traits.length} traits.`)
  } else {
    console.log('Traits already have content. Skipped.')
  }
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => process.exit())
