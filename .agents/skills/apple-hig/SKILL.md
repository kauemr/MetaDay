---
name: metaday-apple-hig
description: Apply Apple Human Interface Guidelines principles to MetaDay's React/Vite PWA while preserving its product architecture, dark charcoal and warm-gold brand, accessibility, and responsive behavior.
---

# MetaDay — Apple HIG adaptation skill

Use this skill for visual design, UX, navigation, interaction, accessibility, responsive layout, notifications, forms, and feedback changes in MetaDay.

## Source and scope

- Upstream reference: https://github.com/justinwetch/HIGAgentSkills
- Authoritative source: https://developer.apple.com/design/human-interface-guidelines/
- The upstream skill is an independent synthesis, not an Apple publication. Verify platform-specific claims against Apple's current HIG.
- MetaDay is a React 18 + Vite installable PWA, not a native SwiftUI/UIKit app. Apply transferable design principles; do not copy native-only APIs, measurements, or Liquid Glass implementation literally.
- Keep the product's information architecture and working behavior. Do not rewrite authentication, Supabase, RLS, migrations, subscription logic, or user data as part of visual work.

## MetaDay design direction

- Preserve the brand: warm charcoal, mineral neutrals, ivory text, restrained brass/gold accent.
- No green/blue/purple as brand colors, emoji icons, generic AI sparkles, decorative gradients, floating particles, gratuitous 3D, or repeated glow effects.
- Use Lucide icons consistently with clear meaning; keep icons secondary to labels.
- Prefer clear typography, efficient spacing, strong hierarchy, one primary action per context, and solid content surfaces.
- Reserve translucency for navigation overlays only. Do not apply glass/blur to every card or content surface.
- Use animation only to explain state change or provide feedback. Honor reduced-motion and reduced-transparency preferences.
- Keep mobile and desktop equally usable. Respect safe areas, prevent horizontal overflow, retain visible labels, and keep touch targets comfortably large.
- Use plain Portuguese, action-oriented labels, helpful empty states, and inline validation close to the field.

## Required workflow

1. Inspect relevant React components, CSS, tokens, responsive breakpoints, and tests before editing.
2. Load the relevant upstream HIG references: foundations (accessibility, branding, color, dark mode, design principles, icons, images, inclusion, layout, materials, motion, privacy, RTL, symbols, typography, writing) plus matching component/pattern topics.
3. Separate actual Apple guidance from MetaDay-specific design decisions. Never claim a web adaptation is an Apple requirement.
4. Make the smallest coherent change that improves the whole interaction, not a superficial color-only patch.
5. Preserve semantic HTML, accessible names, keyboard access, focus visibility, contrast, error/success distinction, and reduced-motion behavior.
6. Test build, unit tests, browser smoke tests, narrow mobile and desktop layouts when available. Report source review, automated tests, and real-device verification separately.
7. Do not claim deployment or device testing until it has actually succeeded.

## Review checklist

- Purpose and hierarchy: can a person identify the page's purpose and next action quickly?
- Navigation: top-level sections remain predictable; active state is visible and labeled.
- Content: use cards only when grouping helps; avoid nesting card after card.
- Forms: persistent accessible labels, correct input types, visible validation and focus.
- Feedback: success, warning, and error are distinct; do not use modal alerts for routine status.
- Accessibility: keyboard, focus, text scaling/zoom, contrast, reduced motion/transparency, semantic names.
- Responsive: compact width, safe-area insets, no horizontal scrolling, no hidden actions.
- Privacy: request permissions only in context; explain purpose and collect only necessary data.
