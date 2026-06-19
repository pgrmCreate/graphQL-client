import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'

const graphqlUri = import.meta.env.VITE_GRAPHQL_URL ?? 'http://localhost:3000/graphql'

export const apolloClient = new ApolloClient({
  // HttpLink est la partie transport : chaque operation GraphQL part en POST vers le backend Apollo/Nest.
  link: new HttpLink({
    uri: graphqlUri,
  }),
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          articles: {
            // La liste est paginee cote backend. Ces arguments font partie de la cle de cache Apollo,
            // donc la page 1 et la page 2 ne s'ecrasent pas mutuellement.
            keyArgs: ['page', 'limit'],
            // Le backend renvoie deja une page complete. On remplace donc l'ancienne page par la nouvelle,
            // au lieu de fusionner comme on le ferait pour un infinite scroll.
            merge(_existing, incoming) {
              return incoming
            },
          },
        },
      },
    },
  }),
  connectToDevTools: import.meta.env.DEV,
})
