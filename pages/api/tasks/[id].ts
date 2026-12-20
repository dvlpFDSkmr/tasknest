import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";
import { sendError, isNonEmptyString, isValidStatus, parsedTaskId } from "@/lib/validation";

const ALLOWED = ["GET", "PUT", "PATCH", "DELETE"];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (!req.method || !ALLOWED.includes(req.method)) {
        res.setHeader("Allow", "GET, PUT, PATCH, DELETE");
        return res.status(405).json({ error: `Method : ${req.method} not allowed` });
    }

    const id = parsedTaskId(req.query.id)
    // handles, negative, 0 and non-integer/factional
    if (id === null) {
        return sendError(res, 400, "Task ID must be a positive whole number");
    }

    try {
        const existingTask = await prisma.task.findUnique({ where: { id } });
        if (!existingTask) {
            return res.status(404).json({ error: `Task not found` });
        }

        if (req.method === 'GET') {
            return res.status(200).json({ existingTask });
        }

        if (req.method === 'PUT') {
            const { title, description, status } = req.body ?? {};
            if (!isNonEmptyString(title)) {
                return sendError(res, 400, "Title can not be empty")
            }

            if (!isValidStatus(status)) {
                return sendError(res, 400, "Status must be Pending or Completed")
            }

            if (typeof description !== "string") {
                return sendError(res, 400, "Description must be text");
            }

            const data = {
                title: title.trim(),
                description: description.trim(),
                status
            }

            const updatedTask = await prisma.task.update({ where: { id }, data })

            // 200 ok : GET, PUT, PATCH, DELETE
            return res.status(200).json({ updatedTask });
        }

        if (req.method === 'PATCH') {
            const { status } = req.body ?? {};
            if (!isValidStatus(status)) {
                return sendError(res, 400, "Status must be Pending or Completed")
            }

            const patchedTask = await prisma.task.update({
                where: { id },
                data: { status }
            })

            // 200 ok : GET, PUT, PATCH, DELETE
            return res.status(200).json({ patchedTask });
        }

        if (req.method === 'DELETE') {
            await prisma.task.delete({ where: { id } });
            // returns body of which task got deleted
            return res.status(200).json({ message: "Task deleted", task: existingTask })
        }
    } catch (error) {
        console.error("[api/tasks]", error);
        return sendError(res, 500, "Something went wrong");
    }
}