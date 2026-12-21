import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendError } from "@/lib/validation";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    // 405 : method not allowed
    return sendError(res, 405, `Method ${req.method} not allowed`);
  }

  try {
    // The role comes from the database through getCurrentUser
    const user = await requireUser(req, res);
    if (user?.role !== "ADMIN") {
      //403 authorization
      return sendError(res, 403, "Only Admins can do this");
    }

    const members = await prisma.user.findMany({
      where: { role: "MEMBER" },
      select: { id: true, name: true, email: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ members });
  } catch (error) {
    console.log("[api/members]", error);
    return sendError(res, 500, "Something wend wrong");
  }
}
