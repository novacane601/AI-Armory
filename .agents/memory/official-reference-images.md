---
name: Official Reference Images (character-vault)
description: How "official" character images relate to AI image generation and the multi-reference design.
---

# Official Reference Images

The `characterImages` table has `role` = `official | variation | reference`.

- **official** = canonical reference images. MULTIPLE are allowed simultaneously. The image-role PATCH (`characters.ts`) intentionally does NOT demote other officials, and the upload POST (`character-images.ts`) honors `role` so an image can be created directly as official.
- **variation** = AI-generated outputs. **reference** = plain gallery images (not sent to the model).

**Generation** (`generate-image.ts`, `POST /characters/:id/images/generate`): loads ALL `official` images ordered by `createdAt`, caps to the first 8, and passes every one as a reference to `generateImageWithReferences`. Errors only when zero officials exist.

**Why:** the product requirement is that every official reference image is auto-attached to the model to preserve facial identity, clothing style, art style, and overall appearance. Treating "official" as a multi-valued canonical set (not a single primary) is the chosen model — keep new code consistent with that.

**How to apply:** if adding features that read "the official image", remember there can be many. The Prompt Studio (text-prompt) tab still uses only the first official for its copy-prompt text — that is a separate text-export flow, not the in-app generator.

## Provider has no reference-weight knob
Gemini 2.5 Flash Image (Nano Banana) has NO numeric reference weight/strength parameter — references are passed inline as image parts and their influence is enforced purely via the prompt. The generation prompt includes a "TOP PRIORITY" directive making reference images win over conflicting text (face/hair/body/clothing/art style). Don't look for an API weight field; there isn't one.

## Generate response carries a debug payload
`POST /characters/:id/images/generate` returns `{...image, debug}` (schema `GeneratedImageResult` → `GenerateImageDebug`): model, officialReferenceAttached, officialReferenceCount, referenceImages[{id,label,url,role,attached}], finalPrompt, referenceWeight. Also logged server-side via req.log.info. The frontend generate dialog stays open after success to show this.
