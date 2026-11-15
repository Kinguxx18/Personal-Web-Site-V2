
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { config } from '@keystone-6/core'
import { lists } from './schema'
import { withAuth, session } from './auth'

// Comma-separated list of frontend origins allowed to call the API.
const corsOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean)

const databaseUrl = process.env.DATABASE_URL ?? 'file:./keystone.db'

export default withAuth(
  config({
    server: {
      cors: {
        origin: corsOrigins,
        credentials: true,
      },
    },

    db: {
      provider: 'sqlite',
      prismaClientOptions: () => ({
        adapter: new PrismaBetterSqlite3({ url: databaseUrl }),
      }),

      async onConnect(context) {
        // Create an initial user if none exist.
        // Development only; production admins are created deliberately.
        if (process.env.NODE_ENV === 'production') return

        ;(async () => {
          const sudoContext = context.sudo()

          if ((await sudoContext.db.User.count()) !== 0) return

          const password = Array.from(
            crypto.getRandomValues(new Uint8Array(16)),
            byte => byte.toString(16).padStart(2, '0')
          ).join('')

          await sudoContext.db.User.createOne({
            data: {
              name: 'admin',
              email: 'admin@example.com',
              password,
            },
          })

          console.log(
            `Created initial user: admin@example.com / ${password}`
          )
        })().catch(error =>
          console.error('Failed to create initial user:', error)
        )
      },
    },

    lists,
    session,
  })
)
