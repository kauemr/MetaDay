---
name: metaday-apple-hig
description: Apply selected Apple Human Interface Guidelines principles to the MetaDay React/Vite PWA while preserving its product identity and web platform behavior.
---

# MetaDay Apple HIG adaptation

Use this skill whenever changing MetaDay's interface, navigation, interaction, accessibility, layout, or visual system.

## Project constraints

- Stack is React 18 + Vite PWA. Keep React, existing routing/state, Supabase behavior, and current component architecture unless a separate technical task authorizes changes.
- This is a web app, not a native SwiftUI app. Translate principles into accessible HTML, CSS, and React behavior. Never claim CSS blur is native Liquid Glass or that the PWA is a native iOS app.
- Preserve MetaDay's identity: charcoal/near-black surfaces, warm mineral neutrals, restrained gold accent, quiet editorial tone. Do not reintroduce green/purple/blue dashboard accents, emoji icons, decorative particles, or generic AI gradients.
- Do not modify authentication, Supabase schema/data/RLS, subscription entitlements, legal copy, or secrets as part of a visual redesign.
- Prefer existing Lucide icons with visible text labels. Do not imitate SF Symbols artwork or use Apple marks.
- Keep all existing functionality, labels that carry product meaning, and user data intact.

## Design decision workflow

1. Identify the user task and the primary content on the screen.
2. Map destinations, actions, and local controls separately before changing navigation.
3. Inspect the actual React markup, existing CSS cascade, and tests before editing.
4. Apply only relevant HIG principles: purpose, agency, responsibility, familiarity, flexibility, simplicity, craft, and delight.
5. Prioritize content over interface chrome. Avoid turning every piece of information into a separate card; use grouping, alignment, spacing, and restrained separators.
6. Keep materials/blur effects limited to navigation and controls. Keep content surfaces opaque and readable.
7. Use a consistent type scale, semantic color roles, clear hierarchy, stable spacing, and recognizable action labels.
8. Preserve standard scrolling, browser keyboard behavior, focus visibility, and context when navigating.
9. Make touch controls comfortably operable, provide labels and non-color status cues, and support keyboard navigation and larger text/reflow.
10. Give motion a purpose (feedback, continuity, status), keep it interruptible, and honor prefers-reduced-motion.
11. Design empty, loading, success, warning, error, and disabled states only where the product can enter them.
12. Keep privacy and user agency visible: request permissions in context, explain consequences, and avoid pressure-inducing progress mechanics.

## Required verification

- Run `npm test` and `npm run build`.
- Run browser smoke tests when the repository's Playwright environment is available.
- Check mobile and desktop widths, horizontal overflow, focus visibility, reduced motion, and safe-area spacing.
- Verify actual behavior separately from what CSS inspection suggests. Do not claim VoiceOver, device, or accessibility certification without testing those environments.
- Report exactly what changed and what remains unverified.

## Reference skills and official sources

This project adaptation is informed by the community skill collection [CarlosZiegler/apple-hig-skills](https://github.com/CarlosZiegler/apple-hig-skills), especially:
- `apple-design-principles`
- `apple-design-ios`
- `apple-design-foundations`
- `apple-design-accessibility`
- `apple-design-navigation`
- `apple-design-content`
- `apple-design-controls`
- `apple-design-patterns`
- `apple-design-inputs`

Use the current official [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) as the authority for Apple-specific behavior. Useful topics include [Design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles), [Designing for iOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios), [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [Typography](https://developer.apple.com/design/human-interface-guidelines/typography), [Materials](https://developer.apple.com/design/human-interface-guidelines/materials), [Motion](https://developer.apple.com/design/human-interface-guidelines/motion), and [Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars).

The upstream skills are independent community summaries, not Apple publications. Their references were checked on 2026-09-08; verify version-sensitive guidance against the live Apple HIG.
