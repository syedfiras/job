import { expect, it, vi } from "vitest";
import { signSession, verifySession, lifetime } from "../src/lib/auth/token";

it("rejects forged, tampered and expired sessions", () => {
  const id = crypto.randomUUID(),
    secret = crypto.randomUUID();
  const token = signSession(id, secret);
  expect(verifySession(token, secret)).toBe(id);
  expect(verifySession(id, secret)).toBeNull();
  expect(verifySession(token, crypto.randomUUID())).toBeNull();
  expect(verifySession("a" + token.slice(1), secret)).toBeNull();
  vi.useFakeTimers();
  try {
    vi.advanceTimersByTime(lifetime * 1000 + 1);
    expect(verifySession(token, secret)).toBeNull();
  } finally {
    vi.useRealTimers();
  }
});
