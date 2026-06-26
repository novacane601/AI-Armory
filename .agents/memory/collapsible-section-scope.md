---
name: Collapsible section scope (character-detail tabs)
description: When to apply CollapsibleSection in the AI Armory character detail tabs and form
---

Apply collapsible/accordion grouping ONLY to surfaces that have MULTIPLE stacked
content sections. In character-vault that means: the Profile tab, the Images tab
(3 galleries), and the character form (Basics/Appearance/Visual DNA/Personality/Voice).

Do NOT collapse single-content tabs — Voice (one edit-toggle form), Timeline (one
filtered event list), Relationships (one list of cards). Wrapping those just hides
each tab's only content behind an extra click.

**Why:** The stated UX goal was "reduce clutter," not "collapse everything." A tab
already isolates its content; collapsing a single-section tab adds friction without
reducing clutter. A literal reading of the plan (which named those tabs) conflicts
with the actual goal — favor the goal.

**How to apply:** Before wrapping a tab in CollapsibleSection, count its top-level
content groups. 2+ → collapsible helps. 1 → leave it expanded.
