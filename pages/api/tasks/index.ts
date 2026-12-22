// 405 : method not allowed
// 404 : not found
// 400 : Bad request
// 409 : Conflict The request clashes with the current state of the data
// 500 : Internal Server Error

import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { withLogger, withAuth, type AuthedRequest } from "@/lib/middleware";
import { sendError, isNonEmptyString } from "@/lib/validation";

async function listTasks(userId: number, res: NextApiResponse) {
  const tasks = await prisma.task.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  res.status(200).json({ tasks });
}

async function createTask(userId: number, req: NextApiRequest, res: NextApiResponse) {
  const { title, description } = req.body ?? {};

  if (!isNonEmptyString(title)) {
    return sendError(res, 400, "Title is required");
  }

  if (description !== undefined && typeof description !== "string") {
    return sendError(res, 400, "Description must be text");
  }

  const task = await prisma.task.create({
    data: {
      title: title.trim(),
      description: (description ?? "").trim(),
      userId,
    },
  });
  res.status(201).json({ task });
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = (req as AuthedRequest).user;

  if (!user) {
    return sendError(res, 401, "You must be logged in");
  }
  try {
    if (req.method === "GET") {
      return await listTasks(user.id, res);
    }
    if (req.method === "POST") {
      return await createTask(user.id, req, res);
    }
    
    res.setHeader("Allow", "GET, POST");
    return sendError(res, 405, `Method ${req.method} not allowed`);
  } catch (error) {
    console.error("[api/tasks]", error);
    return sendError(res, 500, "Something went wrong");
  }
}
export default withLogger(withAuth(handler));
