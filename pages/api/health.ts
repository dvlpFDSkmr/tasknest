import type { NextApiRequest, NextApiResponse } from "next";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
    console.log(`Method : ${req.method}, url : ${req.url}`)

    const body = {
        status: "ok",
        time: new Date().toString()
    }

    console.log(`sending health response`)

    return res.status(200).json(body);
}