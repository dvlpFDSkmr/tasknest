import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method === 'GET') {
        const tasks = await prisma.task.findMany({ orderBy: { createdAt: "desc" } })
        return res.status(200).json({ tasks });
    }

    if (req.method === 'POST') {
        const { title, description } = req.body;
        if (title === undefined) {
            return res.status(400).json({ error: "Title is required" })
        }

        if (typeof title !== 'string' || title.trim() === "") {
            return res.status(400).json({ error: "Title can not be empty" })
        }

        if (description !== undefined && typeof description !== 'string') {
            return res.status(400).json({ error: "Description must be text" })
        }

        const data = {
            title: title.trim(),
            description: typeof description === 'string' ? description.trim() : ""
        }

        const newTask = await prisma.task.create({ data })
        return res.status(201).json({ newTask });
    }

    // 405 : method not allowed
    // 404 : not found
    // 400 : Bad request
    // 409 : Conflict The request clashes with the current state of the data
    // 500 : Internal Server Error
    res.setHeader('Allow', "GET, POST")

    return res.status(405).json({ error: `Method : ${req.method} not allowed` });
}