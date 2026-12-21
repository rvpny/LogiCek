import { afterEach, describe, expect, it, vi } from "vitest";
import { checkRateLimit, getClientIp } from "./rate-limit";

describe("In-memory rate limiter", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("mengizinkan permintaan sampai batas maksimal lalu menolak dengan 429-style result", () => {
    const ip = `test-ip-${Date.now()}-a`;
    expect(checkRateLimit(ip, 2).allowed).toBe(true);
    expect(checkRateLimit(ip, 2).allowed).toBe(true);

    const blocked = checkRateLimit(ip, 2);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.resetInSeconds).toBeGreaterThan(0);
  });

  it("mereset jendela rate limit setelah 60 detik", () => {
    vi.useFakeTimers();
    const ip = "test-ip-reset-window";

    expect(checkRateLimit(ip, 1).allowed).toBe(true);
    expect(checkRateLimit(ip, 1).allowed).toBe(false);

    vi.advanceTimersByTime(61_000);
    expect(checkRateLimit(ip, 1).allowed).toBe(true);
  });

  it("mengekstrak IP pertama dari header x-forwarded-for", () => {
    const headers = new Headers({
      "x-forwarded-for": "203.0.113.10, 198.51.100.2",
    });
    expect(getClientIp(headers)).toBe("203.0.113.10");
  });
});
