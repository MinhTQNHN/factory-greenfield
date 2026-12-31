---
name: Template
description: A neutral start with no look of its own. Choose a direction before the first screen.
# template = nobody chose yet · chosen = a direction was approved · observed = read from existing code
status: template
colors:
  background: "#ffffff"
  foreground: "#171717"
  card: "#ffffff"
  card-foreground: "#171717"
  popover: "#ffffff"
  popover-foreground: "#171717"
  primary: "#171717"
  primary-foreground: "#fafafa"
  secondary: "#f2f2f2"
  secondary-foreground: "#171717"
  muted: "#f2f2f2"
  muted-foreground: "#595959"
  accent: "#f2f2f2"
  accent-foreground: "#171717"
  destructive: "#b91c1c"
  destructive-foreground: "#ffffff"
  border: "#e0e0e0"
  input: "#8a8a8a"
  ring: "#525252"
dark:
  background: "#101010"
  foreground: "#f2f2f2"
  card: "#181818"
  card-foreground: "#f2f2f2"
  popover: "#1e1e1e"
  popover-foreground: "#f2f2f2"
  primary: "#f2f2f2"
  primary-foreground: "#171717"
  secondary: "#292929"
  secondary-foreground: "#f2f2f2"
  muted: "#292929"
  muted-foreground: "#ababab"
  accent: "#292929"
  accent-foreground: "#f2f2f2"
  destructive: "#f87171"
  destructive-foreground: "#1c0a0a"
  border: "#2e2e2e"
  input: "#707070"
  ring: "#a3a3a3"
typography:
  sans: "system-ui, sans-serif"
radius: 0.5rem
---

# Design

Nobody has chosen a look for this product yet. `status: template` keeps the `tokens` check red until someone does:
write the direction here, put the same values in `src/tokens.css`, and set `status: chosen`.

## Who and what for

## Direction

## Rules

- Colours, fonts and radii come from `src/tokens.css`, through the Tailwind names in `src/index.css`.
- Controls come from `src/components/ui/`. Change them there, not at the place of use.

## Not decided

- Everything above.
