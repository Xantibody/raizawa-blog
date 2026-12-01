import { describe, expect, it } from "vite-plus/test";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "./config";

// Robots.txt generation logic
const generateRobotsTxt = (): string => `User-agent: *
Allow: /
Sitemap: ${SITE_URL}/sitemap.xml`;

// WebSite JSON-LD generation logic
interface WebSiteJsonLd {
  "@context": string;
  "@type": string;
  description: string;
  name: string;
  url: string;
}

const createWebSiteJsonLd = (): WebSiteJsonLd => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  description: SITE_DESCRIPTION,
  name: SITE_TITLE,
  url: SITE_URL,
});

describe("robots.txt", () => {
  describe("content structure", () => {
    it("should include User-agent directive", () => {
      const txt = generateRobotsTxt();
      expect(txt).toContain("User-agent: *");
    });

    it("should include Allow directive", () => {
      const txt = generateRobotsTxt();
      expect(txt).toContain("Allow: /");
    });

    it("should include Sitemap reference", () => {
      const txt = generateRobotsTxt();
      expect(txt).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    });
  });

  describe("format", () => {
    it("should have correct line breaks", () => {
      const txt = generateRobotsTxt();
      const lines = txt.split("\n");
      expect(lines).toHaveLength(3);
    });

    it("should not have trailing whitespace", () => {
      const txt = generateRobotsTxt();
      const lines = txt.split("\n");
      for (const line of lines) {
        expect(line).toBe(line.trimEnd());
      }
    });
  });
});

describe("JSON-LD WebSite schema", () => {
  it("should have correct @context", () => {
    const jsonLd = createWebSiteJsonLd();
    expect(jsonLd["@context"]).toBe("https://schema.org");
  });

  it("should have correct @type", () => {
    const jsonLd = createWebSiteJsonLd();
    expect(jsonLd["@type"]).toBe("WebSite");
  });

  it("should include site name", () => {
    const jsonLd = createWebSiteJsonLd();
    expect(jsonLd.name).toBe(SITE_TITLE);
  });

  it("should include site description", () => {
    const jsonLd = createWebSiteJsonLd();
    expect(jsonLd.description).toBe(SITE_DESCRIPTION);
  });

  it("should include site URL", () => {
    const jsonLd = createWebSiteJsonLd();
    expect(jsonLd.url).toBe(SITE_URL);
  });

  it("should have sorted keys", () => {
    const jsonLd = createWebSiteJsonLd();
    const keys = Object.keys(jsonLd);
    expect(keys).toEqual(["@context", "@type", "description", "name", "url"]);
  });
});

describe("JSON-LD serialization", () => {
  it("should produce valid JSON string", () => {
    const jsonLd = createWebSiteJsonLd();
    const jsonString = JSON.stringify(jsonLd);
    expect(() => JSON.parse(jsonString) as unknown).not.toThrow();
  });
});
