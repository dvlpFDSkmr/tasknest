// current user API, “Who am I?” is an auth question, so it lives in pages/api/auth/ .
import type { NextApiRequest, NextApiResponse } from "next";
import { sendError } from "@/lib/validation";
import { AUTH_COOKIE } from "@/lib/cookies";
import { verifyToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    // 405 : method not allowed
    return sendError(res, 405, `Method ${req.method} not allowed`);
  }

  // Next.js parses the incoming Cookie header into the req.cookies object
  const token = req.cookies[AUTH_COOKIE];
  // only logged in users has the auth cookie
  console.log("cookies:", req.cookies);
  console.log("payload:", token ? verifyToken(token) : "no token");
  if (!token) {
    // 401 : Unauthorized access
    return sendError(res, 401, "You must be logged in");
  }

  // verify token
  const payload = verifyToken(token);
  if (!payload) {
    return sendError(res, 401, "You must be logged in");
  }

  // load the user from DB, password hash is never read from DB
  try {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, role: true },
    });

    if (!user) {
      return sendError(res, 401, "You must be logged in");
    }
    return res.status(200).json(user);
  } catch (error) {
    console.log("[api/auth/me] : ", error);
    return sendError(res, 500, "Something went wrong");
  }
}
