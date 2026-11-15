import { GRAPHQL_URL } from '../constants/api.constants.ts'

export class GraphQLRequestError extends Error {}

type GraphQLResponse<T> = {
  data?: T | null
  errors?: { message: string }[]
}

// Sends a query to Keystone. Throws GraphQLRequestError for network, HTTP and
// GraphQL errors. An aborted request rethrows the original AbortError, so
// callers can tell a cancelled request from a failed one.
export async function graphqlRequest<T>(query: string, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
      signal,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new GraphQLRequestError('Could not reach the server.')
  }

  if (!response.ok) {
    throw new GraphQLRequestError(`The server responded with status ${response.status}.`)
  }

  const result = (await response.json()) as GraphQLResponse<T>
  if (result.errors?.length) throw new GraphQLRequestError(result.errors[0].message)
  if (!result.data) throw new GraphQLRequestError('The server returned no data.')

  return result.data
}
