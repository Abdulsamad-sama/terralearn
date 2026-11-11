import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidateTag, unstable_cache } from "next/cache";
import {
  CACHE_TAGS,
  PAGE_DEPENDENCY_TAGS,
  PAGE_SECTION_COLLECTIONS,
  revalidateResource,
  withCache,
} from "@/lib/cms/revalidate";

vi.mock("next/cache", () => ({
  revalidateTag: vi.fn(),
  unstable_cache: vi.fn(),
}));

describe("revalidate module", () => {
  beforeEach(() => {
    vi.mocked(revalidateTag).mockReset();
    vi.mocked(unstable_cache).mockReset();
  });

  describe("CACHE_TAGS", () => {
    it("generates correct tags for collections, docs, and globals", () => {
      expect(CACHE_TAGS.collection("videos")).toBe("collection:videos");
      expect(CACHE_TAGS.doc("pages", "about")).toBe("pages:about");
      expect(CACHE_TAGS.global("home")).toBe("global:home");
      expect(CACHE_TAGS.global("siteSettings")).toBe("global:siteSettings");
      expect(CACHE_TAGS.global("navigation")).toBe("global:navigation");
    });

    it("includes all embedded page section collections in PAGE_DEPENDENCY_TAGS", () => {
      expect(PAGE_SECTION_COLLECTIONS).toContain("videos");
      expect(PAGE_SECTION_COLLECTIONS).toContain("categories");
      expect(PAGE_SECTION_COLLECTIONS).toContain("events");
      expect(PAGE_SECTION_COLLECTIONS).toContain("testimonials");
      expect(PAGE_DEPENDENCY_TAGS).toContain("collection:videos");
      expect(PAGE_DEPENDENCY_TAGS).toContain("collection:faq");
      expect(PAGE_DEPENDENCY_TAGS).toContain("collection:media");
    });
  });

  describe("revalidateResource", () => {
    it("revalidates collection tag and doc tag when docSlug is provided", () => {
      revalidateResource("pages", "about");
      expect(revalidateTag).toHaveBeenCalledTimes(2);
      expect(revalidateTag).toHaveBeenCalledWith("collection:pages", "max");
      expect(revalidateTag).toHaveBeenCalledWith("pages:about", "max");
    });

    it("revalidates only collection tag when docSlug is omitted", () => {
      revalidateResource("categories");
      expect(revalidateTag).toHaveBeenCalledTimes(1);
      expect(revalidateTag).toHaveBeenCalledWith("collection:categories", "max");
    });

    it("revalidates global tag for globals", () => {
      revalidateResource("home");
      expect(revalidateTag).toHaveBeenCalledWith("global:home", "max");

      revalidateResource("siteSettings");
      expect(revalidateTag).toHaveBeenCalledWith("global:siteSettings", "max");

      revalidateResource("navigation");
      expect(revalidateTag).toHaveBeenCalledWith("global:navigation", "max");
    });

    it("ignores missing static generation store errors outside Next.js request context", () => {
      vi.mocked(revalidateTag).mockImplementation(() => {
        throw new Error("Invariant: static generation store missing in revalidateTag");
      });

      expect(() => revalidateResource("pages")).not.toThrow();
    });
  });

  describe("withCache", () => {
    it("calls cached fetcher when unstable_cache is active", async () => {
      const mockResult = { title: "Test Page" };
      const fetcher = vi.fn().mockResolvedValue(mockResult);
      const cachedFetcher = vi.fn().mockResolvedValue(mockResult);

      vi.mocked(unstable_cache).mockReturnValue(cachedFetcher as never);

      const result = await withCache(fetcher, ["key"], { tags: ["tag1"] });

      expect(unstable_cache).toHaveBeenCalledWith(fetcher, ["key"], {
        tags: ["tag1"],
        revalidate: 3600,
      });
      expect(cachedFetcher).toHaveBeenCalledTimes(1);
      expect(result).toBe(mockResult);
    });

    it("falls back to executing fetcher when incrementalCache is missing", async () => {
      const mockResult = { data: 123 };
      const fetcher = vi.fn().mockResolvedValue(mockResult);

      vi.mocked(unstable_cache).mockImplementation(() => {
        return vi.fn().mockRejectedValue(new Error("Invariant: incrementalCache missing in unstable_cache"));
      });

      const result = await withCache(fetcher, ["key"], { tags: ["tag1"] });

      expect(fetcher).toHaveBeenCalledTimes(1);
      expect(result).toBe(mockResult);
    });

    it("re-throws unexpected errors from cached fetcher", async () => {
      const dbError = new Error("Database connection timed out");
      const fetcher = vi.fn();

      vi.mocked(unstable_cache).mockImplementation(() => {
        return vi.fn().mockRejectedValue(dbError);
      });

      await expect(withCache(fetcher, ["key"], { tags: ["tag1"] })).rejects.toThrow(
        "Database connection timed out",
      );
    });
  });
});

