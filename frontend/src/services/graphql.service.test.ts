import { afterEach, describe, expect, it, vi } from 'vitest'
import { GraphQLRequestError, graphqlRequest } from './graphql.service.ts'
import { HttpError } from './http.service.ts'

afterEach(() => vi.unstubAllGlobals())

function stubFetch(impl: () => Promise<Response>) {
  const fetchMock = vi.fn(impl)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('graphqlRequest', () => {
  it('posts the query to the local Keystone endpoint and returns data', async () => {
    const fetchMock = stubFetch(async () => Response.json({ data: { skillsCount: 3 } }))

    await expect(graphqlRequest('{ skillsCount }')).resolves.toEqual({ skillsCount: 3 })

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('http://localhost:3000/api/graphql')
    expect(init.method).toBe('POST')
    expect(JSON.parse(String(init.body))).toEqual({ query: '{ skillsCount }' })
  })

  it('throws a GraphQLRequestError with the first GraphQL error', async () => {
    stubFetch(async () => Response.json({ errors: [{ message: 'Access denied' }], data: null }))
    await expect(graphqlRequest('{ x }')).rejects.toThrow(new GraphQLRequestError('Access denied'))
  })

  it('throws a GraphQLRequestError when there is no data', async () => {
    stubFetch(async () => Response.json({ data: null }))
    await expect(graphqlRequest('{ x }')).rejects.toBeInstanceOf(GraphQLRequestError)
  })

  it('throws an HttpError on HTTP errors', async () => {
    stubFetch(async () => new Response('', { status: 500 }))
    await expect(graphqlRequest('{ x }')).rejects.toBeInstanceOf(HttpError)
  })

  it('throws an HttpError when the server cannot be reached', async () => {
    stubFetch(async () => {
      throw new TypeError('Failed to fetch')
    })
    await expect(graphqlRequest('{ x }')).rejects.toThrow(/could not reach/i)
  })

  it('throws an HttpError instead of a SyntaxError for a non-JSON answer', async () => {
    stubFetch(async () => new Response('<html>Not Keystone</html>', { status: 200 }))
    await expect(graphqlRequest('{ x }')).rejects.toBeInstanceOf(HttpError)
  })

  it('rethrows the abort error for cancelled requests', async () => {
    const controller = new AbortController()
    controller.abort()
    stubFetch(async () => {
      throw new DOMException('Aborted', 'AbortError')
    })
    const error = await graphqlRequest('{ x }', controller.signal).catch((e: unknown) => e)
    expect(error).not.toBeInstanceOf(GraphQLRequestError)
    expect(error).not.toBeInstanceOf(HttpError)
  })
})
