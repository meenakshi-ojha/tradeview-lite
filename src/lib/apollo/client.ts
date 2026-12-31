import { ApolloClient, InMemoryCache } from "@apollo/client";
import { BatchHttpLink } from "@apollo/client/link/batch-http";

// Batched: the Markets page alone asks for ~26 sparklines at once, and one
// request carrying all of them beats 26 separate ones.
export const apolloClient = new ApolloClient({
  link: new BatchHttpLink({ uri: "/api/graphql", batchMax: 30, batchInterval: 10 }),
  cache: new InMemoryCache(),
});
