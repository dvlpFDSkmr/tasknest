import { TOKEN_MAX_AGE_SEC } from "./jwt";

// functions that produce the exact Set-Cookie header text for login and logout
export const AUTH_COOKIE = "tasknest_token";
const isProduction = process.env.NODE_ENV === "production";

export function buildAuthCookie(token: string): string {
  const parts = [
    `${AUTH_COOKIE} = ${token}`,
    "Path=/",
    "HttpOnly", // js can not read this
    "SameSite=Lex",
    `Max-Age=${TOKEN_MAX_AGE_SEC}`,
  ];
  // local dev uses http, for production we have to push secure
  if (isProduction) parts.push("Secure");
  return parts.join(", ");
}

// for clearning the cookie its done by sending max-age = 0
// The server can't delete a cookie directly; it asks the browser to replace it with one that expires immediately.
export function buildClearCookie(): string {
  // clear cookie
  const parts = [`${AUTH_COOKIE} =`, "Path=/", "HttpOnly", "SameSite=Lex", `Max-Age=0`];
  if (isProduction) parts.push("Secure");
  return parts.join(", ");
}

// clear cookie and setcookie must have same path

// npx tsx --env-file=.env -e "import('./lib/cookies.ts').then(m => console.log(m.buildAuthCookie('abc.def.ghi')))"
