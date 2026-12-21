// current user API, "Who am I?" is an auth question, so it lives in pages/api/auth/
import type { NextApiRequest, NextApiResponse } from "next";
import { getCurrentUser } from "@/lib/auth";
import { sendError } from "@/lib/validation";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return sendError(res, 405, `Method ${req.method} not allowed`);
  }

  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return sendError(res, 401, "You must be logged in");
    }
    return res.status(200).json({ user });
  } catch (error) {
    console.error("[api/auth/me]", error);
    return sendError(res, 500, "Something went wrong");
  }
}