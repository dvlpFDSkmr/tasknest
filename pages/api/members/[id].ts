import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { withLogger, withAuth, withAdmin } from "@/lib/middleware";
import { sendError, parsedTaskId } from "@/lib/validation";

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "DELETE") {
    res.setHeader("Allow", "DELETE");
    return sendError(res, 405, `Method ${req.method} not allowed`);
  }

  try {
    const id = parsedTaskId(req.query.id);
    if (id === null) return sendError(res, 400, "Member ID must be a positive whole number");

    // only MEMBER accounts can be removed here, never an admin
    const member = await prisma.user.findUnique({ where: { id } });
    if (!member || member.role !== "MEMBER") {
      return sendError(res, 404, "Member not found");
    }

    // onDelete: Cascade (6.15) removes their tasks too
    await prisma.user.delete({ where: { id } });
    return res.status(200).json({ message: "Member removed" });
  } catch (error) {
    console.error("[api/members/[id]]", error);
    return sendError(res, 500, "Something went wrong");
  }
}

export default withLogger(withAuth(withAdmin(handler)));
