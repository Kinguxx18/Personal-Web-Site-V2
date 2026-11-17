import type { IncomingMessage, ServerResponse } from 'node:http'
import { loadEnv, type Plugin } from 'vite'
import { apiError } from './apiResponse.ts'
import { handleContactRequest } from './contact/handler.ts'

async function toWebRequest(req: IncomingMessage): Promise<Request> {
  const headers = new Headers()
  for (const [name, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) value.forEach((item) => headers.append(name, item))
    else if (value !== undefined) headers.set(name, value)
  }

  const method = req.method ?? 'GET'
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(chunk as Buffer)
  const hasBody = method !== 'GET' && method !== 'HEAD'

  return new Request(`http://${req.headers.host ?? 'localhost'}/api/contact`, {
    method,
    headers,
    body: hasBody ? new Uint8Array(Buffer.concat(chunks)) : undefined,
  })
}

async function sendWebResponse(response: Response, res: ServerResponse) {
  res.statusCode = response.status
  response.headers.forEach((value, name) => res.setHeader(name, value))
  res.end(Buffer.from(await response.arrayBuffer()))
}

export function devApiPlugin(): Plugin {
  return {
    name: 'dev-contact-api',
    configureServer(server) {
      // Loads every key from .env files (not only VITE_*). They stay on the
      // server: only VITE_* keys are ever exposed to the browser bundle.
      const env = loadEnv(server.config.mode, server.config.envDir, '')

      server.middlewares.use('/api/contact', async (req, res) => {
        try {
          const response = await handleContactRequest(await toWebRequest(req), env)
          await sendWebResponse(response, res)
        } catch (error) {
          // Last safety net for bugs in the handler or the adapter: log the
          // details here and answer with the generic INTERNAL error.
          console.error('[api/contact] Unexpected error:', error)
          // If the failure happened mid-response the headers are already out
          // and cannot be replaced; just close the connection.
          if (res.headersSent) res.end()
          else await sendWebResponse(apiError('INTERNAL'), res)
        }
      })
    },
  }
}
