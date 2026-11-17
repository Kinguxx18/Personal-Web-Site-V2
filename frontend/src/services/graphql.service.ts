import { GRAPHQL_URL } from '../config/env.config.ts'
import { fetchJson } from './http.service.ts'

// GraphQL-level failure: the HTTP request worked, but Keystone reported errors
// in the body (GraphQL usually answers 200 even then) or returned no data.
// Network, status and non-JSON failures are HttpError (http.service.ts).
export class GraphQLRequestError extends Error {}

type GraphQLResponse<T> = {
  data?: T | null
  errors?: { message: string }[]
}

// Sends a query to Keystone. Throws HttpError for network/HTTP failures and
// GraphQLRequestError for errors reported by GraphQL. An aborted request
// rethrows the original AbortError. The thrown messages are for debugging:
// the UI shows its own generic text (useAsyncData), never Keystone's.
export async function graphqlRequest<T>(query: string, signal?: AbortSignal): Promise<T> {
  const result = await fetchJson<GraphQLResponse<T> | undefined>(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
    signal,
  })

  if (result?.errors?.length) throw new GraphQLRequestError(result.errors[0].message)
  if (!result?.data) throw new GraphQLRequestError('The server returned no data.')

  return result.data
}
