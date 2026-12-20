import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const id = Number(req.query.id);

    const existingTask = await prisma.task.findUnique({ where: { id } });
    if (!existingTask) {
        return res.status(404).json({ error: `Task not found` });
    }

    if (req.method === 'GET') {
        return res.status(200).json({ existingTask });
    }

    if (req.method === 'PUT') {
        const { title, description, status } = req.body;
        const updatedTask = await prisma.task.update({
            where: { id },
            data: { title, description, status }
        })

        // 200 ok : GET, PUT, PATCH, DELETE
        return res.status(200).json({ updatedTask });
    }

    if (req.method === 'PATCH') {
        const { status } = req.body;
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