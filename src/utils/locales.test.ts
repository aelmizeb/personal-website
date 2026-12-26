import { describe, it, expect } from "vitest";
import en from "../../public/locales/en.json";
import fr from "../../public/locales/fr.json";
import { Routes } from "./routes";

// Lists every key as a dotted path, e.g. "navbar.home".
function keys(obj: object, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([key, value]) =>
    value && typeof value === "object" ? keys(value, `${prefix}${key}.`) : [`${prefix}${key}`]
  );
}

describe("locales", () => {
  it("have the same keys in English and French", () => {
    expect(keys(fr).sort()).toEqual(keys(en).sort());
  });

  it("have no empty text", () => {
    for (const locale of [en, fr]) {
      for (const key of keys(locale)) {
        const value = key.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], locale);
        expect(value, key).not.toBe("");
      }
    }
  });

  it("translate the label of every route", () => {
    for (const route of Routes) {
      expect(en.navbar, route.label).toHaveProperty(route.label);
      expect(fr.navbar, route.label).toHaveProperty(route.label);
    }
  });
});
