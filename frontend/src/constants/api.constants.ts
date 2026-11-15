// Keystone GraphQL endpoint. Set VITE_GRAPHQL_URL for other environments; the
// default is the local `npm run dev` server in backend/.
export const GRAPHQL_URL: string =
  import.meta.env.VITE_GRAPHQL_URL || 'http://localhost:3000/api/graphql'
