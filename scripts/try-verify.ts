import "dotenv/config";
import jwt from "jsonwebtoken";
import { signToken, verifyToken } from "@/lib/jwt";

async function main() {
  // a genuine token
  const goodToken = signToken({ userId: 1, role: "ADMIN" });
  console.log("1. valid: ", verifyToken(goodToken));

  // tempered token : replace the payload with one that says MEMBER → ADMIN for user 2
  const [header, , signature] = goodToken.split(".");

  const fakePayload = Buffer.from(JSON.stringify({ userId: 2, role: "ADMIN" })).toString("base64url");
  console.log("2. tampered:", verifyToken(`${header}.${fakePayload}.${signature}`));

  // expired token
  const shortLived = jwt.sign({ userId: 1, role: "ADMIN" }, process.env.JWT_SECRET!, { expiresIn: 1 });
  // let it expire
  await new Promise((resolve) => setTimeout(resolve, 2000));
  console.log("3. expired: ", verifyToken(shortLived));
}

main();

// Valid → { userId: 1, role: 'ADMIN' } . 
// Tampered → [auth] token invalid then null . 
// Expired → [auth] token expired at … then null .
