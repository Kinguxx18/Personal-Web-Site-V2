
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { config } from '@keystone-6/core'
import { lists } from './schema.ts'
import { withAuth, session } from './auth.ts'

export default withAuth(
  config({
    server: {
      cors: {
        origin: ['http://localhost:5173'],
        credentials: true,
      },
    },

    db: {
      provider: 'sqlite',
      prismaClientOptions: () => ({
        adapter: new PrismaBetterSqlite3({ url: 'file:./keystone.db' }),
      }),

      async onConnect(context) {
        // Create an initial user if none exist.
        // Development only; do not use this in production.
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

    apolloConfig: {
      plugins: [
        {
          async requestDidStart(requestContext) {
            console.log(
              'graphql operation',
              requestContext.request.operationName ?? '(unnamed operation)'
            )

            return {
              async didEncounterErrors(requestContext) {
                console.error(...requestContext.errors)
              },
            }
          },
        },
      ],
    },

    lists,
    session,
  })
)

