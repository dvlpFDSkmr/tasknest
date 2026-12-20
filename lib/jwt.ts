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

// signToken, CREATING A JWT, can also be decoded
export function signToken(payload: TokenPayload): string {
  // jwt.sign adds iat (issued-at) automatically and exp because of expiresIn
  //  default algorithm is HS256
  return jwt.sign(payload, getJwtSecret(), { expiresIn: TOKEN_MAX_AGE_SEC });
}

// VERFYING A TOKEN & testing with valid , tampered(touched) and an expired token
// jwt.decode only reads the payload and doesn't check the signature. Anyone could forge a token. Always verify .
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload & TokenPayload;
    return { userId: decoded.userId, role: decoded.role };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      console.log("[auth] token expired at", error.expiredAt);
    } else {
      console.log("[auth] token invalid");
    }
    return null;
  }
}
