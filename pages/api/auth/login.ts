import { signToken } from "@/lib/jwt";
import { buildAuthCookie } from "@/lib/cookies";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { isNonEmptyString, sendError } from "@/lib/validation";
import type { NextApiRequest, NextApiResponse } from "next";
import { use } from "react";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    // 405 : method not allowed
    return sendError(res, 405, `Method ${req.method} not allowed`);
  }

  const { email, password } = req.body ?? {};
  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    // 400 : method not found
    return sendError(res, 400, `Email and password are required`);
  }

  try {
    // find user
    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    // check password
    const passwordCheck = user ? await verifyPassword(password, user.password) : false;
    if (!user || !passwordCheck) {
      // 401 : Unauthorized HTTP error
      return sendError(res, 401, "Invalid email or password");
    }

    const token = signToken({userId : user.id, role : user.role});
    res.setHeader("Set-Cookie", buildAuthCookie(token))

    return res.status(200).json({
      id: user.id,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    console.error("[api/auth/login]", error);
    return sendError(res, 500, "Something wend wrong");
  }
}
