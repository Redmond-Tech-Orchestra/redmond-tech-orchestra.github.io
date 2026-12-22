import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";
import type { ResponsiveImage } from "./responsiveImage";

/**
 * Display images live in src/assets/img/ so Astro can generate optimized,
 * responsive derivatives at build time. Content JSON keeps referring to them
 * by their site path (e.g. "/img/concerts/poster.jpg"), which maps to
 * src/assets/img/concerts/poster.jpg. Unknown paths fail the build.
 *
 * SVGs are served as-is from public/ (they are already resolution-independent).
 */
const modules = import.meta.glob<{ default: ImageMetadata }>(
  "../assets/img/**/*.{png,jpg,jpeg,webp,avif,gif,PNG,JPG,JPEG}",
  { eager: true },
);
const images = new Map(
  Object.entries(modules).map(([file, mod]) => [file.replace(/^\.\.\/assets/, ""), mod.default]),
);

export function resolveImage(path: string): ImageMetadata {
  const image = images.get(path);
  if (!image) {
    throw new Error(
      `Image "${path}" was not found. Display images must exist at src/assets${path}.`,
    );
  }
  return image;
}

export type ImagePreset = {
  /** Candidate widths in CSS pixels; widths larger than the source are dropped. */
  widths: number[];
  sizes: string;
  quality?: number;
};

export const PRESETS = {
  hero: { widths: [640, 960, 1280, 1920, 2400], sizes: "100vw" },
  posterPortrait: {
    widths: [320, 480, 640, 800, 1200],
    sizes: "(max-width: 800px) calc(100vw - 3rem), 400px",
    quality: 85,
  },
  posterLandscape: {
    widths: [480, 640, 960, 1200, 1600],
    sizes: "(max-width: 800px) calc(100vw - 3rem), 576px",
    quality: 85,
  },
  carousel: {
    widths: [400, 640, 960, 1200],
    sizes: "(min-width: 640px) min(478px, calc(50vw - 2.25rem)), calc(100vw - 3rem)",
  },
  column: { widths: [400, 600, 800, 1200], sizes: "(max-width: 760px) calc(100vw - 3rem), 576px" },
  figure: {
    widths: [480, 820, 1240, 1640],
    sizes: "(max-width: 868px) calc(100vw - 3rem), 820px",
  },
  teamPhoto: { widths: [140, 280, 420], sizes: "140px" },
  memberPhoto: { widths: [56, 112, 168], sizes: "56px" },
  logo: { widths: [400, 800, 1200], sizes: "(min-width: 601px) 400px, calc(100vw - 3rem)" },
  logoWide: { widths: [355, 710, 1100, 1600], sizes: "(min-width: 601px) 80vw, calc(100vw - 3rem)" },
} satisfies Record<string, ImagePreset>;

/** Builds WebP srcset/sizes/dimensions for a display image. */
export async function responsiveImage(path: string, preset: ImagePreset): Promise<ResponsiveImage> {
  if (path.endsWith(".svg")) return { src: path };
  const source = resolveImage(path);
  let widths = preset.widths.filter((w) => w <= source.width);
  if (widths.length < preset.widths.length && !widths.includes(source.width)) {
    widths = [...widths, source.width];
  }
  const fallbackWidth = widths[Math.floor((widths.length - 1) / 2)];
  const result = await getImage({
    src: source,
    widths,
    width: fallbackWidth,
    sizes: preset.sizes,
    format: "webp",
    quality: preset.quality ?? 80,
  });
  return {
    src: result.src,
    srcSet: result.srcSet.attribute,
    sizes: preset.sizes,
    width: fallbackWidth,
    height: Math.round((source.height * fallbackWidth) / source.width),
  };
}

/** Resolves many paths with the same preset into a lookup map. */
export async function responsiveImages(
  paths: (string | undefined)[],
  preset: ImagePreset,
): Promise<Record<string, ResponsiveImage>> {
  const unique = [...new Set(paths.filter((p): p is string => Boolean(p)))];
  const entries = await Promise.all(unique.map(async (p) => [p, await responsiveImage(p, preset)] as const));
  return Object.fromEntries(entries);
}

/** URL of the original (unresized) file, e.g. for lightboxes and structured data. */
export function originalImageUrl(path: string): string {
  return path.endsWith(".svg") ? path : resolveImage(path).src;
}

/** Fixed-size JPEG for social cards (Open Graph / Twitter). */
export async function socialImageUrl(path: string): Promise<string> {
  const result = await getImage({ src: resolveImage(path), width: 1200, format: "jpg", quality: 85 });
  return result.src;
}
