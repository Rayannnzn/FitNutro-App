import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const listen = vi.hoisted(() => vi.fn((_port: number, ready: () => void) => ready()));
vi.mock("dotenv/config", () => ({}));
vi.mock("../src/app.js", () => ({ app: { listen } }));

beforeEach(() => vi.resetModules());
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("index.ts", () => {
  it.each([
    ["5123", 5123],
    ["", 4000],
  ])("with PORT=%j listens on %i", async (port, expected) => {
    vi.stubEnv("PORT", port);
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    await import("../src/index.js");
    expect(listen).toHaveBeenLastCalledWith(expected, expect.any(Function));
    expect(log).toHaveBeenCalledWith(expect.stringContaining(`:${expected}`));
  });
});

describe("db.ts", () => {
  it("refuses to start without DATABASE_URL", async () => {
    vi.stubEnv("DATABASE_URL", "");
    await expect(import("../src/db.js")).rejects.toThrow("DATABASE_URL is not set");
  });

  it("creates a client without connecting", async () => {
    vi.stubEnv("DATABASE_URL", "postgresql://u:p@127.0.0.1:1/none");
    expect((await import("../src/db.js")).prisma).toBeDefined();
  });
});
