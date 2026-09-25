# Study Sanctuary

Act as an Expert Frontend Developer and UI/UX Designer. I am building a mobile-first web application designed for students and competitive exam aspirants. 

Please analyze the attached reference images/wireframes and generate the frontend code.

PROJECT OVERVIEW:

This is an anonymous, minimalist support network focused on student mental health, empathy, and peer-to-mentor connection. It is strictly an "anti-doomscrolling" app. The UI must not be addictive. It should feel calm, safe, and frictionless.

TECH STACK:

[Insert your preferred tech stack here, e.g., Next.js, React, Tailwind CSS, Shadcn UI]

DESIGN SYSTEM & VIBE:

- Colors: Calm, muted tones (soft blues, grays, off-whites). Avoid bright, anxiety-inducing colors like bright red or neon.

- Typography: Clean, highly legible sans-serif (e.g., Inter or Roboto).

- Layout: Mobile-first, lots of whitespace, minimalist cards without heavy shadows.

- Anti-addictive UI: No infinite scrolling, no "likes" (use a "relatable" or "hug" icon instead), no follower counts, and no profile pictures (use generic avatars or abstract shapes).

CORE PAGES & INTERCONNECTIONS:

1. Landing / Vibe Check Page (Initial Screen):

- A simple daily check-in: "How are you feeling today?" with 3-4 emoji options (e.g., Burnt out, Anxious, Motivated).

- A minimalist chart/dashboard showing the aggregated "mood" of other students today.

- Navigation bar to access the Feed or Accountability matching.

2. The "Anti-Doomscroll" Feed:

- Displays a highly constrained list of anonymous text posts (maximum 10-15 posts per session, then a message says "You're caught up, go study!").

- Posts should display tags (e.g., #MockFails, #NeedAdvice).

- Each post card has an "Expand" button to read the full vent/story and see verified Mentor replies.

- A floating action button (FAB) to "Share a thought" anonymously.

3. Create Post Modal:

- Clean text area with a character limit.

- Dropdown to select a tag.

- A visual indicator (small shield icon) reminding users: "AI Moderation is active. Keep it supportive."

4. 24-Hour Accountability Sprint (Matching Page):

- A simple screen to "Find a Study Partner".

- Once matched, displays a temporary chat UI that only lasts for 24 hours.

- A simple checklist UI where the two users can tick off their daily study goals together.

INSTRUCTIONS:

1. Start by setting up the global layout, navigation (bottom tab bar for mobile), and the calm color palette.

2. Build the exact UI components shown in the attached reference images, mapping them to the features described above.

3. Keep the code modular, well-commented, and ready for me to plug in my backend APIs later.

Let's start by building the main Feed layout and the "Create Post" modal first.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/9a25c61d-7e97-580d-9012-a086c625152b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
