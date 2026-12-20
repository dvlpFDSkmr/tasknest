import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method === 'GET') {
        const tasks = await prisma.task.findMany({ orderBy: { createdAt: "desc" } })
        return res.status(200).json({ tasks });
    }

    if (req.method === 'POST') {
        const { title, description } = req.body;
        const newTask = await prisma.task.create({
            data: { title, description: description ?? "" },
        })
        return res.status(201).json({ newTask });
    }

    // 405 : method not allowed
    // 404 : not found
    // 400 : Bad request
    res.setHeader('Allow', "GET, POST")

    return res.status(405).json({ error: `Method : ${req.method} not allowed` });
}