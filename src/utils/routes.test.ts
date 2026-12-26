import { describe, it, expect } from "vitest";
import { Routes, navRoutes, footerRoutes, localizedHref, type Route } from "./routes";

const route = (en: string, fr: string): Route => ({ label: "x", href: { en, fr }, placement: "nav" });

describe("localizedHref", () => {
  it("prefixes the language and adds a trailing slash", () => {
    expect(localizedHref(route("/about", "/a-propos"), "en")).toBe("/en/about/");
    expect(localizedHref(route("/about", "/a-propos"), "fr")).toBe("/fr/a-propos/");
  });

  it("maps the root path to the language home", () => {
    expect(localizedHref(route("/", "/fr"), "en")).toBe("/en/");
  });

  it("does not prefix a path that already starts with the language", () => {
    expect(localizedHref(route("/", "/fr"), "fr")).toBe("/fr/");
  });
});

describe("Routes", () => {
  it("splits every route between the menu and the footer", () => {
    expect(navRoutes.length + footerRoutes.length).toBe(Routes.length);
    expect(navRoutes.every((r) => r.placement === "nav")).toBe(true);
    expect(footerRoutes.every((r) => r.placement === "footer")).toBe(true);
  });

  it("keeps the privacy policy in the footer", () => {
    expect(footerRoutes.map((r) => r.label)).toContain("privacy-policy");
    expect(navRoutes.map((r) => r.label)).not.toContain("privacy-policy");
  });

  it("has unique labels and unique paths per language", () => {
    const unique = (values: string[]) => new Set(values).size === values.length;

    expect(unique(Routes.map((r) => r.label))).toBe(true);
    expect(unique(Routes.map((r) => r.href.en))).toBe(true);
    expect(unique(Routes.map((r) => r.href.fr))).toBe(true);
  });
});
