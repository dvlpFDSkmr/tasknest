import type { NextApiRequest, NextApiResponse } from "next";
import { getCurrentUser } from "./auth";
import { sendError } from "./validation";
import type { Currentuser } from "../types/types";

export type Handler = (req: NextApiRequest, res: NextApiResponse) => Promise<void> | void;

export type Middleware = (handler: Handler) => Handler;

// A request that withAuth has identified carries the user
export type AuthedRequest = NextApiRequest & { user?: Currentuser };

export const withLogger: Middleware = (handler) => {
  return async (req, res) => {
    const start = Date.now();
    console.log(`→ ${req.method} ${req.url}`);
    await handler(req, res);
    console.log(`← ${req.method} ${req.url} ${res.statusCode} (${Date.now() - start} ms)`);
  };
};

export const withAuth: Middleware = (handler) => {
  return async (req, res) => {
    const user = await getCurrentUser(req);
    if (!user) {
      return sendError(res, 401, "You must be logged in");
    }
    (req as AuthedRequest).user = user;
    await handler(req, res);
  };
};

export const withAdmin: Middleware = (handler) => {
  return async (req, res) => {
    const user = (req as AuthedRequest).user;
    if (!user) {
      return sendError(res, 401, "You must be logged in");
    }
    if (user.role !== "ADMIN") {
      return sendError(res, 403, "Only admins can do this");
    }
    await handler(req, res);
  };
};
