import { Request } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { GraphQLError } from "graphql";

export interface GraphQLContext {
  userId: string | null;
}

export const buildGraphQLContext = ({ req }: { req: Request }): GraphQLContext => {
  const header = req.headers.authorization;
  if (!header) return { userId: null };

  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new GraphQLError("Invalid Authorization header", {
      extensions: { code: "UNAUTHENTICATED", http: { status: 401 } }
    });
  }

  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret) throw new Error("JWT_ACCESS_SECRET is not configured");

  try {
    const decoded = jwt.verify(token, secret) as JwtPayload & { id?: string; _id?: string };
    const userId = decoded.id ?? decoded._id ?? decoded.sub;
    if (typeof userId !== "string") throw new Error("Token has no user ID");
    return { userId };
  } catch {
    throw new GraphQLError("Invalid or expired token", {
      extensions: { code: "UNAUTHENTICATED", http: { status: 401 } }
    });
  }
};

export const requireAuth = (context: GraphQLContext): string => {
  if (!context.userId) {
    throw new GraphQLError("Authentication required", {
      extensions: { code: "UNAUTHENTICATED", http: { status: 401 } }
    });
  }
  return context.userId;
};
