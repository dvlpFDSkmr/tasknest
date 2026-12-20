// single file for all type of validation making api code much cleaner

import { NextApiResponse } from "next";

export type taskStatus = 'PENDING' | 'COMPLETED';

export function sendError(res: NextApiResponse, status: number, message: string) {
    return res.status(status).json({ error: message })
}

// value is string is a TypeScript type guard, if return true then "value is string"
export function isNonEmptyString(value: unknown): value is string {
    return typeof value === 'string' && value.trim() === ''
}

export function isValidStatus(value: unknown): value is taskStatus {
    return value === "PENDING" || value === "COMPLETED";
}

export function parsedTaskId(raw: string | string[] | undefined): number | null {
    if (typeof raw !== 'string') {
        return null;
    }
    const id = Number(raw);
    if (!Number.isInteger(id) || id <= 0) {
        return null
    }
    return id;
}