import type { NextApiRequest, NextApiResponse } from "next";
import { sendError } from "@/lib/validation";
import { buildClearCookie } from "@/lib/cookies";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    // 405 : method not allowed
    return sendError(res, 405, `Method ${req.method} not allowed`);
  }

  // The server can't delete a cookie directly; it asks the browser to replace it with one that expires immediately.
  res.setHeader("Set-Cookie", buildClearCookie());
  return res.status(200).json({ message: "Logged Out" });
}
