
import { getContext } from '@keystone-6/core/context'
import config from './keystone'
import * as PrismaModule from './generated/prisma/client'

async function main() {
  // sudo: the User list only allows signed-in admins, and this runs from the terminal.
  const context = getContext(config, PrismaModule).sudo()

  const email = 'jeramy9876@gmail.com'
  const newPassword = process.env.RESET_ADMIN_PASSWORD

  if (!newPassword || newPassword.length < 12) {
    throw new Error(
      'Define RESET_ADMIN_PASSWORD con una contraseña de al menos 12 caracteres.'
    )
  }

  const users = await context.query.User.findMany({
    where: { email: { equals: email } },
    query: 'id email name',
  })

  if (users.length === 0) {
    throw new Error(`No se encontró el usuario ${email}`)
  }

  await context.query.User.updateOne({
    where: { id: users[0].id },
    data: { password: newPassword },
    query: 'id email name',
  })

  console.log(`Contraseña actualizada para ${email}`)
}

main()
  .catch(error => {
    console.error('No se pudo actualizar la contraseña:', error)
    process.exitCode = 1
  })
  .finally(() => process.exit())

