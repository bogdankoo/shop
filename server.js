import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { gql } from "graphql-tag";
import { PrismaClient } from "./src/generated/prisma/client.js";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({ url: "file:./prisma/dev.db" });
const prisma = new PrismaClient({ adapter });

const typeDefs = gql`
  type SizeStock {
    size: Int!
    inStock: Boolean!
  }

  type Product {
    id: ID!
    title: String!
    price: Float!
    image: String!
    description: String
    material: String
    inStock: Boolean
    sizes: [SizeStock!]!
  }

  type Query {
    products: [Product!]!
    product(id: ID!): Product
  }

  input ProductInput {
    title: String!
    price: Float!
    image: String!
    description: String
    material: String
    inStock: Boolean
  }

  type Mutation {
    deleteProduct(id: ID!): Boolean
    createProduct(input: ProductInput!): Product!
    updateProduct(id: ID!, input: ProductInput!): Product
  }
`;

const resolvers = {
  Query: {
    products: async () => {
      const products = await prisma.product.findMany();
      return products.map((p) => ({
        ...p,
        sizes: JSON.parse(p.sizesStock || "[]"),
      }));
    },
    product: async (_, { id }) => {
      const p = await prisma.product.findUnique({
        where: { id: Number(id) },
      });
      if (!p) return null;
      const sizes = JSON.parse(p.sizesStock || "[]");
      return {
        ...p,
        sizes,
      };
    },
  },
  Mutation: {
    deleteProduct: async (_, { id }) => {
      try {
        await prisma.product.delete({ where: { id: Number(id) } });
        return true;
      } catch {
        return false;
      }
    },
    createProduct: async (_, { input }) => {
      const product = await prisma.product.create({
        data: input,
      });
      return { ...product, sizes: JSON.parse(product.sizesStock || "[]") };
    },
    updateProduct: async (_, { id, input }) => {
      const product = await prisma.product.update({
        data: input,
        where: { id: Number(id) },
      });
      return { ...product, sizes: JSON.parse(product.sizesStock || "[]") };
    },
  },
};

const server = new ApolloServer({ typeDefs, resolvers });

const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
});

console.log(`🚀 Server ready at ${url}`);
