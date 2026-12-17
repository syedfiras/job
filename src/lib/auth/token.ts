import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export const lifetime = 60 * 60 * 24 * 7;
const payload = z.object({ id: z.uuid(), expires: z.int().positive() });

function signature(body: string, secret: string) {
  return createHmac("sha256", z.string().min(32).parse(secret))
    .update(body)
    .digest("base64url");
}

export function signSession(id: string, secret: string) {
  const claims = payload.parse({ id, expires: Date.now() + lifetime * 1000 });
  const body = Buffer.from(JSON.stringify(claims)).toString("base64url");
  return body + "." + signature(body, secret);
}

export function verifySession(token: string, secret: string) {
  if (!/^[\w-]{1,256}\.[\w-]{43}$/.test(token)) return null;
  const [body, mac] = token.split(".");
  if (!timingSafeEqual(Buffer.from(mac), Buffer.from(signature(body, secret))))
    return null;
  try {
    const claims = payload.parse(
      JSON.parse(Buffer.from(body, "base64url").toString()),
    );
    return claims.expires > Date.now() ? claims.id : null;
  } catch {
    return null;
  }
}
