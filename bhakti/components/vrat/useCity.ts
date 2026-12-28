"use client";
import { useEffect, useState } from "react";

/** The reader's city, shared with the calendar and reminders (localStorage "bhakti-city"). */
export function useCity(): [string, (c: string) => void] {
  const [city, setCity] = useState("kolkata");
  useEffect(() => { try { const c = localStorage.getItem("bhakti-city"); if (c) setCity(c); } catch {} }, []);
  const set = (c: string) => { setCity(c); try { localStorage.setItem("bhakti-city", c); } catch {} };
  return [city, set];
}

export const fmtDay = (iso: string, lang: string) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString(lang === "en" ? "en-IN" : `${lang}-IN`, { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export type Occ = { d: string; a?: string; b?: string };
export const occLabel = (o: Occ, lang: string) => (o.a && o.b && o.a !== o.b ? `${fmtDay(o.a, lang)} – ${fmtDay(o.b, lang)}` : fmtDay(o.d, lang));
