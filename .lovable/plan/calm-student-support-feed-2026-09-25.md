# Calm Student Support Feed

## Scope
Build the first usable mobile-first screen at `/`: the constrained anonymous feed plus a complete “Share a thought” modal. Use realistic local sample content so backend APIs can be connected later.

## Experience
- Calm off-white, mist-blue, and charcoal palette with generous whitespace and restrained borders.
- Compact top bar, short wellbeing prompt, finite-session progress, and tag filters.
- Anonymous post cards with generic abstract identities, tags, relatable/hug action, expandable stories, and clearly marked mentor replies.
- A deliberate end-of-feed state: “You’re caught up. Go study!” with no infinite loading.
- Fixed mobile bottom navigation and a prominent compose action; desktop remains a focused, centered reading column.

## Create Post
- Accessible modal with a 500-character textarea and live count.
- Tag selector, anonymous-posting reassurance, and AI moderation notice with shield icon.
- Disabled/ready submission states and a local success confirmation; no persistence until backend APIs are connected.

## Technical details
- Reuse the existing React, TanStack Router, Tailwind CSS, shadcn dialog/button/select/textarea, and Lucide icons.
- Keep mock data and feed components modular under `src/components/feed`.
- Define all visual colors, typography, shadows, and motion in semantic tokens in `src/styles.css`.
- Add route-specific metadata and replace template metadata.
- Verify the modal, expansion, filters, finite feed state, and responsive layouts in the running preview.
