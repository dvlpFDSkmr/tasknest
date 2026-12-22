// current user API, "Who am I?" is an auth question, so it lives in pages/api/auth/
import type { NextApiRequest, NextApiResponse } from "next";
import { withAuth, withLogger, type AuthedRequest } from "@/lib/middleware";
import { sendError } from "@/lib/validation";

function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return sendError(res, 405, `Method ${req.method} not allowed`);
  }

  const user = (req as AuthedRequest).user;
  return res.status(200).json({ user });
}

export default withLogger(withAuth(handler))
