---
name: Reduced-motion + CSS keyframe design
description: How the global reduce-motion rule interacts with new CSS animations in character-vault, and how to design keyframes so the reduced state looks correct.
---

The character-vault `html.reduce-motion` rule in `index.css` sets
`animation-duration: 0.001ms !important` (and transition-duration) on every
element/pseudo. Because it uses `!important` on the longhand, it overrides any
non-important `animation` shorthand regardless of specificity — so new CSS
keyframe animations are auto-neutralized without extra wiring.

**Consequence (the non-obvious part):** with ~0ms duration the animation jumps
straight to its *final keyframe*. Design that final state to be a neutral
resting state:
- Use full rotations (`to { rotate(360deg) }`) not partial (180deg) so the
  reduced state isn't left visibly rotated.
- One-shot decorative anims (sparks) should end at `opacity: 0`.
- Selected/active affordance must NOT rely on animation alone — provide a static
  indicator (e.g. `.nav-icon-active` color + drop-shadow, an active bg/ring) so
  selection stays visible under reduced motion.

**Why:** users with reduced motion still need clear active/selected state and
must not see frozen mid-animation artifacts.

**How to apply:** when adding any keyframe animation to this app, check what the
final keyframe looks like as a static state, and pair active-state animations
with a non-animated visual cue. Keep anims transform/opacity/filter-only for
mobile perf.
