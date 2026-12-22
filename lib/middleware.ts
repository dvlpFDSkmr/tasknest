import type { NextApiResponse, NextApiRequest } from "next";
import { getCurrentUser } from "./auth";
import { sendError } from "./validation";
import type { Currentuser } from "../types/types";

// handler is actual nextjs api handler
export type Handler = (req: NextApiRequest, res: NextApiResponse) => Promise<void> | void;

// handler is passe and returned from miidleware type
export type Middleare = (handler: Handler) => Handler;

// receives handler and returns a new async (req, res) => {…} wrapper.
export const withLogger: Middleare = (handler) => {
  return async (req, res) => {
    const start = Date.now();
    console.log(`→ ${req.method} ${req.url}`);
    await handler(req, res);
    console.log(`← ${req.method} ${req.url} ${res.statusCode} (${Date.now() - start} ms)`);
  };
};

export type AuthedRequest = NextApiRequest & { user?: Currentuser };

export const withAuth: Middleare = (handler) => {
  return async (req, res) => {
    const user = await getCurrentUser(req);
    if (!user) {
      return sendError(res, 401, "You must me logged in");
    }

    // (req as AuthedRequest) tells TypeScript “trust me, this request may have a user property”. withAuth guarantees it's set before the handler runs.
    (req as AuthedRequest).user = user;
    await handler(req, res);
  };
};

// withAdmin . It reads the user that withAuth attached: (req as AuthedRequest).user
