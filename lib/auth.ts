// authentecation helper to refactor me.ts

import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "./prisma";
import { verifyToken } from "./jwt";
import { AUTH_COOKIE } from "./cookies";
import { sendError } from "./validation";
import type { Currentuser } from "../types/types";
import { retry } from "next/dist/compiled/@next/font/dist/google/retry";


// cookie → verifyToken → findUnique → user | null
export async function getCurrentUser(req: NextApiRequest): Promise<Currentuser | null> {
  const token = req.cookies[AUTH_COOKIE];
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  return prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, name: true, email: true, role: true },
  });
}

// answers 401 if no user is there
// user? return it : send 401 + return null
export async function requireUser(req: NextApiRequest, res: NextApiResponse): Promise<Currentuser | null> {
  const user = await getCurrentUser(req);
  if (!user) {
    sendError(res, 401, "You must be logged in");
    return null;
  }
  return user;
}
