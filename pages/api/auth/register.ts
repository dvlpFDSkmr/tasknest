import { signToken } from "@/lib/jwt";
import { buildAuthCookie } from "@/lib/cookies";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { isNonEmptyString, sendError } from "@/lib/validation";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    // 405 : method not allowed
    return sendError(res, 405, `Method ${req.method} not allowed`);
  }

  const { name, email, password } = req.body ?? {};
  if (!isNonEmptyString(email) || !isNonEmptyString(password) || !isNonEmptyString(name)) {
    // 400 : method not found
    return sendError(res, 400, `Email and password are required`);
  }

  if (!email.includes("@")) {
    return sendError(res, 400, "Email must contain an @");
  }

  if (password.length < 8) {
    return sendError(res, 400, "Password must be at least 8 characters");
  }
  
  try {
    const cleanEmail = email.trim().toLowerCase();

    // is email already exists
    const existingEmail = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });
    if (existingEmail) {
      return sendError(res, 409, "A user with this email already exists");
    }

    const passwordHash = await hashPassword(password);
    // create user
    const user = await prisma.user.create({
      data: { name: name.trim(), email: cleanEmail, password: passwordHash, role: "MEMBER" },
    });

    // 201 : successfully created
    return res.status(201).json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error("[api/auth/register]", error);
    return sendError(res, 500, "Something went wrong");
  }
}
