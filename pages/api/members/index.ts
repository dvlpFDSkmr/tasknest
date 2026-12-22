import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { withLogger, withAuth, withAdmin } from "@/lib/middleware";
import { sendError } from "@/lib/validation";

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return sendError(res, 405, `Method ${req.method} not allowed`);
  }
  
  try {
    const members = await prisma.user.findMany({
      where: { role: "MEMBER" },
      select: { id: true, name: true, email: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    return res.status(200).json({ members });
  } catch (error) {
    console.error("[api/members]", error);
    return sendError(res, 500, "Something went wrong");
  }
}
export default withLogger(withAuth(withAdmin(handler)));
