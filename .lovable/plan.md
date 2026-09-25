# D-Void mobile feed update

## Changes
- Rename all visible app and page metadata from Quietly to D-Void.
- Start the feed with no sample posts, so only genuinely submitted responses appear during the current session.
- Keep the existing clear empty state when no responses exist.
- Present the experience as a focused mobile-width app, including on wider screens.
- Move the “Share a thought” control into the top header and remove the floating and desktop versions.

## Technical details
- Preserve the typed local feed model so a real response API can replace it later.
- Keep anonymous posting, filtering, finite-feed behavior, and bottom navigation unchanged.
- Verify the empty state, top sharing action, posting flow, mobile sizing, and page metadata.
