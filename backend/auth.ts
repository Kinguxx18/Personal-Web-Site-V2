
import { createAuth } from '@keystone-6/auth'
import { statelessSessions } from '@keystone-6/core/session'

const { withAuth } = createAuth({
  listKey: 'User',
  identityField: 'email',
  secretField: 'password',
  sessionData: 'id name email',
})

const sessionSecret =
  process.env.SESSION_SECRET ??
  'development-only-secret-change-before-production-123456'

const session = statelessSessions({
  maxAge: 60 * 60 * 24,
  secret: sessionSecret,
})

export { withAuth, session }
