import "dotenv/config";
import { signToken } from "@/lib/jwt";

const token = signToken({ userId: 1, role: "ADMIN" });
console.log(`Token : ${token}`);

const parts_of_token = token.split(".");
console.log(`Parts length : ${parts_of_token.length}`);

const payload = JSON.parse(Buffer.from(parts_of_token[1], "base64url").toString());
console.log("decoded payload (no secret needed!):", payload);
console.log("lifetime seconds:", payload.exp - payload.iat);
