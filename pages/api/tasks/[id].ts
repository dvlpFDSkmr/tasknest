import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { withLogger, withAuth, type AuthedRequest } from "@/lib/middleware";
import { sendError, parsedTaskId, isNonEmptyString, isValidStatus } from "@/lib/validation";

const ALLOWED = ["GET", "PUT", "PATCH", "DELETE"];

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!ALLOWED.includes(req.method ?? "")) {
    res.setHeader("Allow", ALLOWED.join(", "));
    return sendError(res, 405, `Method ${req.method} not allowed`);
  }

  // withAuth already found the user and attached it to req
  const user = (req as AuthedRequest).user;
  if (!user) return sendError(res, 401, "You must be logged in");

  try {
    const id = parsedTaskId(req.query.id);
    if (id === null) return sendError(res, 400, "Task ID must be a positive whole number");

    // the task must exist AND belong to this user
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing || existing.userId !== user.id) {
      return sendError(res, 404, "Task not found");
    }

    if (req.method === "GET") {
      return res.status(200).json({ task: existing });
    }

    if (req.method === "PUT") {
      const { title, description, status } = req.body ?? {};
      if (!isNonEmptyString(title)) return sendError(res, 400, "Title is required");
      if (typeof description !== "string") return sendError(res, 400, "Description must be text");
      if (!isValidStatus(status)) {
        return sendError(res, 400, "Status must be PENDING or COMPLETED");
      }
      const task = await prisma.task.update({
        where: { id },
        data: { title: title.trim(), description: description.trim(), status },
      });
      return res.status(200).json({ task });
    }

    if (req.method === "PATCH") {
      const { status } = req.body ?? {};
      if (!isValidStatus(status)) {
        return sendError(res, 400, "Status must be PENDING or COMPLETED");
      }
      const task = await prisma.task.update({ where: { id }, data: { status } });
      return res.status(200).json({ task });
    }

    // DELETE
    await prisma.task.delete({ where: { id } });
    return res.status(200).json({ message: "Task deleted", task: existing });
  } catch (error) {
    console.error("[api/tasks/[id]]", error);
    return sendError(res, 500, "Something went wrong");
  }
}

export default withLogger(withAuth(handler));
