import type { charactersTable } from "@workspace/db";

export const VISUAL_FORGE_SHOT_TYPES = [
  "portrait",
  "full_body",
  "action_scene",
  "environment",
] as const;
export type VisualForgeShotType = (typeof VISUAL_FORGE_SHOT_TYPES)[number];

export const VISUAL_FORGE_ART_STYLES = [
  "realistic",
  "cinematic",
  "pixar",
  "anime",
  "claymation",
] as const;
export type VisualForgeArtStyle = (typeof VISUAL_FORGE_ART_STYLES)[number];

export function isVisualForgeShotType(v: unknown): v is VisualForgeShotType {
  return typeof v === "string" && (VISUAL_FORGE_SHOT_TYPES as readonly string[]).includes(v);
}

export function isVisualForgeArtStyle(v: unknown): v is VisualForgeArtStyle {
  return typeof v === "string" && (VISUAL_FORGE_ART_STYLES as readonly string[]).includes(v);
}

/**
 * Thrown by {@link generateVisualForgeImage} while no external image-generation
 * provider has been wired into the Visual Forge integration point. The route
 * translates this into a 503 `provider_not_configured` status.
 */
export class VisualForgeProviderNotConfiguredError extends Error {
  readonly code = "provider_not_configured";
  constructor(
    message = "Image generation isn't connected yet. Your prompt is ready — connect an image-generation provider to render it in the forge.",
  ) {
    super(message);
    this.name = "VisualForgeProviderNotConfiguredError";
  }
}

export interface VisualForgeGenerationRequest {
  /** The final, user-reviewed prompt composed from the character profile + options. */
  prompt: string;
  shotType: VisualForgeShotType;
  artStyle: VisualForgeArtStyle;
  /** Full character record, available to providers that want reference images or extra context. */
  character: typeof charactersTable.$inferSelect;
}

export interface VisualForgeGeneratedImage {
  /** Publicly servable URL of the generated image (e.g. an /api/storage path). */
  url: string;
  mimeType: string;
}

/**
 * Visual Forge image-generation seam.
 *
 * INTEGRATION POINT: wire an external image-generation API here. An
 * implementation should send `request.prompt` (optionally using `request.shotType`,
 * `request.artStyle`, and reference images from `request.character`) to the
 * provider, persist the returned bytes to object storage, and return the stored
 * URL + mime type. The route then records it as a character image variation.
 *
 * Until a provider is connected this intentionally fails loudly rather than
 * returning placeholder data, so callers get an explicit, honest signal.
 */
export async function generateVisualForgeImage(
  _request: VisualForgeGenerationRequest,
): Promise<VisualForgeGeneratedImage> {
  throw new VisualForgeProviderNotConfiguredError();
}
