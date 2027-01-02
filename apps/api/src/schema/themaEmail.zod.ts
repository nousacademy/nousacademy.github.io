import { z } from "zod";

const BodyLinkSchema = z.object({
  region: z.string().trim().min(1).max(120),
  view: z.string().trim().max(80),
  href: z.enum([
    "/human-body/front",
    "/human-body/back",
    "/human-body/head",
    "/human-body/subtle",
  ]),
});

const ReadingSchema = z.object({
  rising: z.string().trim().min(1).max(1000),
  sun: z.string().trim().min(1).max(1000),
  moon: z.string().trim().min(1).max(1000),
  loadedWedgesHeading: z.string().trim().min(1).max(80),
  loadedWedges: z.array(z.string().trim().min(1).max(1000)).min(1).max(10),
  planetsLead: z.string().trim().min(1).max(200),
  planetPlacements: z.array(z.string().trim().min(1).max(500)).max(10),
  aspects: z.array(z.string().trim().min(1).max(1000)).min(1).max(10),
  constitution: z.string().trim().min(1).max(1000),
  bodyIntro: z.string().trim().min(1).max(200),
  bodyLinks: z.array(BodyLinkSchema).min(1).max(12),
  axis: z.string().trim().min(1).max(1000),
  wordCount: z.number().int().min(0).max(2000),
});

const PlanetRowSchema = z.object({
  glyph: z.string().trim().min(1).max(8),
  name: z.string().trim().min(1).max(40),
  sign: z.string().trim().min(1).max(40),
  signGlyph: z.string().trim().min(1).max(8),
  degree: z.string().trim().min(1).max(20),
  house: z.number().int().min(1).max(12),
  retrograde: z.boolean(),
});

const AngleRowSchema = z.object({
  name: z.string().trim().min(1).max(30),
  sign: z.string().trim().min(1).max(40),
  signGlyph: z.string().trim().min(1).max(8),
  degree: z.string().trim().min(1).max(20),
  house: z.number().int().min(1).max(12),
});

const ChartSchema = z.object({
  ascendant: AngleRowSchema,
  midheaven: AngleRowSchema,
  planets: z.array(PlanetRowSchema).min(1).max(10),
  aspects: z.array(z.string().trim().min(1).max(120)).max(20),
});

export const ThemaEmailSchema = z.object({
  email: z.string().trim().email().max(320),
  chart_type: z.enum(["thema_mundi", "birth"]),
  title: z.string().trim().min(1).max(120),
  chart_summary: z.string().trim().min(1).max(4000),
  sigil_png_base64: z
    .string()
    .trim()
    .max(2_000_000)
    .regex(/^[A-Za-z0-9+/]+={0,2}$/)
    .optional(),
  chart: ChartSchema,
  reading: ReadingSchema,
});

export type ThemaEmailPayload = z.infer<typeof ThemaEmailSchema>;
