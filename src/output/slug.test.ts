import { describe, it, expect } from "vitest";
import { domainSlug } from "./slug.js";

describe("domainSlug", () => {
  it("lowercases and hyphenates", () => {
    expect(domainSlug("Authentication Service")).toBe("authentication-service");
  });

  it("strips non-alphanumeric characters", () => {
    expect(domainSlug("Auth & Users!")).toBe("auth-users");
  });

  it("trims leading and trailing hyphens", () => {
    expect(domainSlug("---test---")).toBe("test");
  });

  it("returns 'domain' for empty input", () => {
    expect(domainSlug("")).toBe("domain");
    expect(domainSlug("!!!")).toBe("domain");
  });

  it("truncates to 64 characters", () => {
    const long = "a".repeat(80);
    expect(domainSlug(long).length).toBeLessThanOrEqual(64);
  });
});
