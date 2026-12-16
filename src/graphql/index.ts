import { Express } from "express";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express4";
import { typeDefs } from "./typeDefs";
import { resolvers } from "./resolvers";
import { buildGraphQLContext } from "./context";

export const mountGraphQL = async (app: Express): Promise<void> => {
  const server = new ApolloServer({ typeDefs, resolvers });
  await server.start();
  app.use("/graphql", expressMiddleware(server, {
    context: async ({ req }) => buildGraphQLContext({ req })
  }));
};
