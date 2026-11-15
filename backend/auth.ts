
import { createAuth } from '@keystone-6/auth'
import { statelessSessions } from '@keystone-6/core/session'

const { withAuth } = createAuth({
  listKey: 'User',
  identityField: 'email',
  secretField: 'password',
  sessionData: 'id name email',
})

const sessionSecret = process.env.SESSION_SECRET

if (process.env.NODE_ENV === 'production' && (!sessionSecret || sessionSecret.length < 32)) {
  throw new Error('SESSION_SECRET must be set to at least 32 characters in production.')
}

const session = statelessSessions({
  maxAge: 60 * 60 * 24,
  secret: sessionSecret ?? 'development-only-secret-change-before-production-123456',
})

export { withAuth, session }
