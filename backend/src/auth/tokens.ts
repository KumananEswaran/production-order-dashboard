import { jwtVerify, SignJWT } from "jose";

const LIFETIMES = { access: "15m", refresh: "30d" } as const;

export type TokenType = keyof typeof LIFETIMES;

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is undefined");
  }

  return new TextEncoder().encode(secret);
}

export function signToken(userId: number, type: TokenType): Promise<string> {
  return new SignJWT()
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setAudience(type)
    .setIssuedAt()
    .setExpirationTime(LIFETIMES[type])
    .sign(getSecret());
}

export async function verifyToken(token: string, type: TokenType): Promise<number> {
  const secret = getSecret();
  const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"], audience: type });
  return Number(payload.sub);
}
