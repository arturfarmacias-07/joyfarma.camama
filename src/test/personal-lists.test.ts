import { describe, expect, it } from "vitest";
import { MAX_RECENT, pushRecent, sanitizeIds, toggleId } from "@/lib/shortlist";

describe("A minha lista (favourites)", () => {
  it("first tap saves the product at the top", () => {
    expect(toggleId(["a", "b"], "c")).toEqual(["c", "a", "b"]);
  });
  it("second tap removes it", () => {
    expect(toggleId(["c", "a", "b"], "c")).toEqual(["a", "b"]);
  });
  it("never keeps more than the limit", () => {
    expect(toggleId(["a", "b", "c"], "d", 3)).toEqual(["d", "a", "b"]);
  });
});

describe("Vistos recentemente", () => {
  it("re-opening a product moves it to the top without duplicating it", () => {
    expect(pushRecent(["a", "b", "c"], "c")).toEqual(["c", "a", "b"]);
  });
  it("keeps at most 8 products", () => {
    const ids = Array.from({ length: 12 }, (_, i) => `p${i}`);
    const list = ids.reduce<string[]>((acc, id) => pushRecent(acc, id), []);
    expect(MAX_RECENT).toBe(8);
    expect(list).toHaveLength(8);
    expect(list[0]).toBe("p11");
    expect(list).not.toContain("p3");
  });
});

describe("Saved data cleaning", () => {
  it("drops broken, empty and duplicated entries", () => {
    expect(sanitizeIds(["a", "", 3, null, "a", " b ", "x".repeat(200)], 10)).toEqual(["a", "b"]);
  });
  it("ignores anything that is not a list", () => {
    expect(sanitizeIds({ a: 1 }, 10)).toEqual([]);
    expect(sanitizeIds("abc", 10)).toEqual([]);
  });
});
