---
name: Radix UI SelectItem empty string value
description: Using value="" on a Radix UI SelectItem causes a silent React runtime crash — the entire tree unmounts leaving only the dark background.
---

## Rule
Never use `value=""` on a shadcn/Radix UI `<SelectItem>`. Use a sentinel string like `"__none__"` and convert it to `null` in the `onValueChange` handler.

**Why:** Radix UI Select treats the item value as a key internally and throws a runtime error for empty strings. React catches this during render and unmounts the entire tree — no error boundary, no console error visible in screenshots, just a blank (dark-background) page.

**How to apply:** When a Select needs a "None" / unset option:
```tsx
<Select
  value={field ?? "__none__"}
  onValueChange={(val) => setField(val === "__none__" ? null : val)}
>
  <SelectItem value="__none__">None</SelectItem>
  ...
</Select>
```
