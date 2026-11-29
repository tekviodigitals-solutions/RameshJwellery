import { afterEach, describe, expect, it, vi } from "vitest";
import { browserHasSupabase } from "./live-data";

afterEach(() => vi.unstubAllEnvs());

describe("Supabase browser configuration", () => {
  it("allows public pages to skip optional subscriptions without browser credentials", () => {
    vi.stubEnv("VITE_SUPABASE_URL", "");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "");
    expect(browserHasSupabase()).toBe(false);
  });

  it("rejects an invalid URL and accepts a configured preview", () => {
    vi.stubEnv("VITE_SUPABASE_URL", "lhunflpnztrvwijyyckt");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    expect(browserHasSupabase()).toBe(false);
    vi.stubEnv("VITE_SUPABASE_URL", "https://test.supabase.co");
    expect(browserHasSupabase()).toBe(true);
  });
});
