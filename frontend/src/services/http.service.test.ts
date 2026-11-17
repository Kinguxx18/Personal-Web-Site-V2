import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchJson, HttpError } from './http.service.ts'

afterEach(() => vi.unstubAllGlobals())

function stubFetch(impl: () => Promise<Response>) {
  const fetchMock = vi.fn(impl)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

async function httpErrorFrom(promise: Promise<unknown>) {
  const error = await promise.catch((e: unknown) => e)
  expect(error).toBeInstanceOf(HttpError)
  return error as HttpError
}

describe('fetchJson', () => {
  it('passes the request through and returns the parsed body', async () => {
    const fetchMock = stubFetch(async () => Response.json({ hello: 'world' }))

    await expect(fetchJson('/x', { method: 'POST', body: '{}' })).resolves.toEqual({ hello: 'world' })
    expect(fetchMock).toHaveBeenCalledWith('/x', { method: 'POST', body: '{}' })
  })

  it('returns undefined for an empty successful body', async () => {
    stubFetch(async () => new Response(null, { status: 204 }))
    await expect(fetchJson('/x')).resolves.toBeUndefined()
  })

  it('throws a network HttpError when there is no answer', async () => {
    stubFetch(async () => {
      throw new TypeError('Failed to fetch')
    })
    const error = await httpErrorFrom(fetchJson('/x'))
    expect(error.kind).toBe('network')
    expect(error.message).toMatch(/could not reach/i)
  })

  it('throws a status HttpError with the status and the JSON body', async () => {
    stubFetch(async () => Response.json({ ok: false, code: 'INTERNAL' }, { status: 500 }))
    const error = await httpErrorFrom(fetchJson('/x'))
    expect(error.kind).toBe('status')
    expect(error.status).toBe(500)
    expect(error.body).toEqual({ ok: false, code: 'INTERNAL' })
  })

  it('keeps the status when an error body is not JSON', async () => {
    stubFetch(async () => new Response('<html>Bad gateway</html>', { status: 502 }))
    const error = await httpErrorFrom(fetchJson('/x'))
    expect(error.kind).toBe('status')
    expect(error.status).toBe(502)
    expect(error.body).toBeUndefined()
  })

  it('throws an invalid-response HttpError for a 2xx body that is not JSON', async () => {
    stubFetch(async () => new Response('<!doctype html>', { status: 200 }))
    const error = await httpErrorFrom(fetchJson('/x'))
    expect(error.kind).toBe('invalid-response')
  })

  it('rethrows the abort error for cancelled requests', async () => {
    const controller = new AbortController()
    controller.abort()
    stubFetch(async () => {
      throw new DOMException('Aborted', 'AbortError')
    })
    const error = await fetchJson('/x', { signal: controller.signal }).catch((e: unknown) => e)
    expect(error).not.toBeInstanceOf(HttpError)
    expect((error as DOMException).name).toBe('AbortError')
  })
})
