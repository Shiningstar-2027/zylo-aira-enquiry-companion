import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { sitemapStaticPaths, sitemapXML } from "@/lib/sitemap";

describe("Public sitemap", () => {
  it("lists only the home page and public legal pages", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(sitemapStaticPaths(router)).toEqual(["/", "/privacy-policy", "/terms-and-conditions"]);
  });

  it("uses the published origin without invented modification dates", () => {
    const xml = sitemapXML("https://zylo-aira-enquiry-companion.lovable.app", [{ path: "/" }]);
    expect(xml).toContain("<loc>https://zylo-aira-enquiry-companion.lovable.app/</loc>");
    expect(xml).not.toContain("<lastmod>");
  });
});