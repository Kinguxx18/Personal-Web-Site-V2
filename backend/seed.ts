import { getContext } from '@keystone-6/core/context'
import config from './keystone'
import * as PrismaModule from './generated/prisma/client'

const profile = {
  name: 'Jeramy Mairena',
  role: 'Full Stack Developer',
  about:
    "I don't give up easily on a hard problem: I try different approaches, and when I reach my limits I ask for help and learn from the people around me. I believe things should be done properly and at the right time, even under pressure. For me, experience isn't knowing one way to do something, but understanding several and choosing the best one for the job. I value responsibility, discipline, organization and security, and I see difficult situations as challenges that push me to improve.",
}

const traits = [
  {
    title: 'Gaming',
    description: 'Games inspire my eye for detail, interaction, and immersive experiences.',
    icon: 'gaming',
    detail:
      'Games taught me to notice small details and to care about how an interface feels to use. I try to bring that same attention to the things I build.',
  },
  {
    title: 'Coffee',
    description: 'Coffee is part of my daily routine and keeps me energized while I learn and build.',
    icon: 'coffee',
    detail:
      'A good cup in the morning is how my day starts, and it usually keeps me company during long study and coding sessions.',
  },
  {
    title: 'Running',
    description: 'Running helps me stay disciplined, clear my mind, and keep moving forward.',
    icon: 'running',
    detail:
      'Going out for a run is my way to reset. It teaches me consistency, one step after another, which is also how I approach learning and big projects.',
  },
  {
    title: 'Healthy Lifestyle',
    description: 'I value maintaining a healthy lifestyle and finding balance between work, learning, and personal well-being.',
    icon: 'healthy',
    detail:
      'Eating well, moving and resting enough keep my head clear, so I can do my best work without burning out.',
  },
]

const skillCategories = [
  {
    name: 'Front End',
    skills: [
      { name: 'Angular', iconSlug: 'angular' },
      { name: 'React', iconSlug: 'react' },
      { name: 'TypeScript', iconSlug: 'typescript' },
      { name: 'HTML5', iconSlug: 'html5' },
      { name: 'CSS3', iconSlug: 'css' },
    ],
  },
  {
    name: 'Back End',
    skills: [
      { name: 'Entity Framework', iconSlug: '' },
      { name: '.NET', iconSlug: 'dotnet' },
      { name: '.NET Core', iconSlug: 'dotnet' },
      { name: 'REST APIs', iconSlug: '' },
      { name: 'C#', iconSlug: '' },
      { name: 'SQL', iconSlug: '' },
    ],
  },
  {
    name: 'Tools',
    skills: [
      { name: 'Git', iconSlug: 'git' },
      { name: 'GitHub', iconSlug: 'github' },
      { name: 'Postman', iconSlug: 'postman' },
      { name: 'Sourcetree', iconSlug: 'sourcetree' },
      { name: 'Agile', iconSlug: '' },
      { name: 'OOP', iconSlug: '' },
    ],
  },
  {
    name: 'Cloud',
    skills: [{ name: 'AWS', iconSlug: '' }],
  },
]

async function main() {
  const context = getContext(config, PrismaModule)

  const replace = process.argv.includes('--replace')

  if ((await context.prisma.profile.count()) > 0) {
    if (!replace) {
      console.log('Content already exists. Nothing to seed. Use --replace to overwrite it.')
      return
    }
    await context.prisma.skill.deleteMany()
    await context.prisma.skillCategory.deleteMany()
    await context.prisma.trait.deleteMany()
    await context.prisma.profile.deleteMany()
  }

  await context.query.Profile.createOne({ data: profile })

  for (const [index, trait] of traits.entries()) {
    await context.query.Trait.createOne({ data: { ...trait, order: index + 1 } })
  }

  for (const [index, category] of skillCategories.entries()) {
    await context.query.SkillCategory.createOne({
      data: {
        name: category.name,
        order: index + 1,
        skills: {
          create: category.skills.map((skill, skillIndex) => ({ ...skill, order: skillIndex + 1 })),
        },
      },
    })
  }

  console.log(
    `Seeded profile, ${traits.length} traits, ${skillCategories.length} categories and ${skillCategories.reduce((n, c) => n + c.skills.length, 0)} skills.`,
  )
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => process.exit())
