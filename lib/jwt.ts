// This command generates a cryptographically secure, 64-character random hexadecimal string (256 bits of entropy) using Node.js's built-in crypto module—commonly used for creating a JWT_SECRET or API signing key for your .env file.

// node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

import jwt from "jsonwebtoken";
import type { TokenPayload } from "../types/types";

export const TOKEN_MAX_AGE_SEC = 60 * 60; // 1hr

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(`JWT_SECRET is missing at it to your env`);
  }
  return secret;
}

// signToken , create a real token for the admin, and decode its payload to prove anyone can read it.
export function signToken(payload: TokenPayload): string {
  // jwt.sign adds iat (issued-at) automatically and exp because of expiresIn
  //  default algorithm is HS256
  return jwt.sign(payload, getJwtSecret(), { expiresIn: TOKEN_MAX_AGE_SEC });
}
