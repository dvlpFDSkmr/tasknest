import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const rawId = req.query.id;
    if (typeof rawId !== "string") {
        // 400 Bad Request
        return res.status(400).json({ error: "Task ID is required" });
    }

    const id = Number(rawId);
    // handles, negative, 0 and non-integer/factional
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Task ID must be a positive whole number" });
    }

    const existingTask = await prisma.task.findUnique({ where: { id } });
    if (!existingTask) {
        return res.status(404).json({ error: `Task not found` });
    }

    if (req.method === 'GET') {
        return res.status(200).json({ existingTask });
    }

    if (req.method === 'PUT') {
        const { title, description, status } = req.body;
        if (typeof title !== 'string' && title.trim() === "") {
            return res.status(400).json({ error: "Title must be text" })
        }

        if (status !== 'PENDING' && status !== 'COMPLETED') {
            return res.status(400).json({ error: "Status must be Pending or Completed" })
        }

        if (typeof description !== 'string') {
            return res.status(400).json({ error: "Description must be Text" })
        }

        const data = {
            title: title.trim(),
            description: typeof description === 'string' ? description.trim() : "",
            status
        }

        const updatedTask = await prisma.task.update({ where: { id }, data })

        // 200 ok : GET, PUT, PATCH, DELETE
        return res.status(200).json({ updatedTask });
    }

    if (req.method === 'PATCH') {
        const { status } = req.body ?? {};
        if (status !== 'PENDING' && status !== 'COMPLETED') {
            return res.status(400).json({ error: "Status must be Pending or Completed" })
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

    // telling clients that only GET requests are supported on this endpoint
    res.setHeader('Allow', "GET, PUT, PATCH, DELETE")
    return res.status(405).json({ error: `Method : ${req.method} not allowed` });
}