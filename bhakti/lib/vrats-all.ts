/**
 * Every vrat the site shows: the seven sankalp vrats (lib/vrats.ts) plus the regional and monthly vrats
 * that came with the mobile app (data/vrats-extra.json, same text as the app).
 * The seven keep their own sankalp tracker; the others are read-only pages with their next dates.
 */
import type { Lang } from "./i18n";
import { VRAT_SLUGS, VRATS, type VratSlug } from "./vrats";
import extra from "@/data/vrats-extra.json";

type T3 = Record<Lang, string>;
type L3 = Record<Lang, string[]>;
export type AnyVratKind =
  | { type: "weekly"; weekday: number }
  | { type: "ekadashi" } | { type: "sawan" } | { type: "pradosh" } | { type: "sankashti" } | { type: "purnima" } | { type: "dated" };
export type RegionId = "all" | "bengal" | "odisha" | "north" | "south";
export type AnyVrat = {
  slug: string; region: RegionId; glyph?: string; kind: AnyVratKind; sankalp: boolean;
  name: T3; deity: T3; day: T3; about: T3; katha: L3; steps: L3; food: T3; udyapan: L3; mantra: string;
};

type Raw = Omit<AnyVrat, "sankalp" | "region"> & { region: string };
const X = extra as unknown as { regions: Record<RegionId, T3>; region: Record<string, string>; vrats: Record<string, Raw> };

export const REGION_ORDER: RegionId[] = ["all", "bengal", "odisha", "north", "south"];
export const REGIONS = X.regions;

const fromSeven = (s: VratSlug): AnyVrat => {
  const v = VRATS[s];
  return {
    slug: s, region: (X.region[s] ?? "all") as RegionId, kind: v.kind, sankalp: true,
    name: v.name, deity: v.deity, day: v.day, about: v.about, katha: v.katha, steps: v.steps, food: v.food, udyapan: v.udyapan, mantra: v.mantra,
  };
};

export const ALL_VRATS: AnyVrat[] = [
  ...VRAT_SLUGS.map(fromSeven),
  ...Object.values(X.vrats).map((v) => ({ ...v, region: v.region as RegionId, sankalp: false })),
];
const BY_SLUG = new Map(ALL_VRATS.map((v) => [v.slug, v]));
export const anyVrat = (s: unknown) => (typeof s === "string" ? BY_SLUG.get(s) : undefined);
export const ALL_VRAT_SLUGS = ALL_VRATS.map((v) => v.slug);
