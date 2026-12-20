import { prisma } from "@/lib/prisma";
import { sendError, isNonEmptyString } from "@/lib/validation";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    try {
        if (req.method === 'GET') {
            const tasks = await prisma.task.findMany({ orderBy: { createdAt: "desc" } })
            return res.status(200).json({ tasks });
        }

        if (req.method === 'POST') {
            const { title, description } = req.body ?? {};
            if (title === undefined) {
                return sendError(res, 400, "Title is required")
            }

            if (!isNonEmptyString(title)) {
                return sendError(res, 400, "Title can not be empty")
            }

            if (typeof description !== "string") {
                return sendError(res, 400, "Description must be text");
            }

            const data = {
                title: title.trim(),
                description: description.trim()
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
        return sendError(res, 405, `Method : ${req.method} not allowed`)
    } catch (error) {
        console.error("[api/tasks]", error);
        return sendError(res, 500, "Something went wrong");
    }
}