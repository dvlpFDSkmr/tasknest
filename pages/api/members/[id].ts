import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { sendError, parsedTaskId } from "@/lib/validation";

// deleting users
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "DELETE") {
    res.setHeader("Allow", "DELETE");
    return sendError(res, 405, `Method ${req.method} not allowed`);
  }

  try {
    // The role comes from the database through getCurrentUser
    const user = await requireUser(req, res);
    if (!user) return;

    if (user.role !== "ADMIN") {
      return sendError(res, 403, "Only admins can do this");
    }

    const id = parsedTaskId(req.query.id);
    if (id === null) {
      return sendError(res, 400, "Member ID must be a positive whole number");
    }

    const member = await prisma.user.findUnique({ where: { id } });

    if (!member || member.role !== "MEMBER") {
      return sendError(res, 404, "Member not found");
    }

    await prisma.user.delete({ where: { id } });

    return res.status(200).json({ message: "Member removed" });
  } catch (error) {
    console.error("[api/members/[id]]", error);
    return sendError(res, 500, "Something went wrong");
  }
}
