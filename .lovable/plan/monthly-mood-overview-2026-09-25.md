# Monthly mood overview

## Changes
- Replace the Feed item in the bottom navigation with a Mood item.
- Add a dedicated Mood page opened from that tab.
- Show the current month as a compact day-by-day mood calendar using calm visual markers for happy, sad, frustrated, doing good, and moving well.
- Add a short monthly summary highlighting the dominant mood, positive days, difficult days, and overall direction.
- Keep navigation consistent so students can return to the main circle or open the sprint area.

## Technical details
- Add a typed local mood data module so real check-in data can replace it later.
- Add a reusable bottom navigation shared by the feed and mood pages.
- Use a separate `/mood` route with its own page metadata.
- Verify mobile navigation, selected-tab states, readable calendar layout, and clean runtime behavior.
