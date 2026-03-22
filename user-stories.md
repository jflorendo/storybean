# StoryBean — User Stories

> Interactive AI picture stories for children aged 2–5.
> Built as a side project / Langfuse learning exercise.
> Primary user: Mia (Jose's daughter, born Oct 2023)

---

## Personas

### 🧒 Mia (Primary User)
- Age: 2–5 years old
- Cannot read yet
- Short attention span (3–5 minutes per story)
- Responds to bright colours, pictures, and simple interactions
- Loves animals, bright colours, and repetition
- Interacts by tapping the screen

### 👨‍👧 Jose (Parent / Secondary User)
- Sits with Mia during stories (initially)
- Wants content to be safe, educational, and age-appropriate
- Learning Langfuse as a professional skill via this project
- Monitors usage and controls API spend

---

## Epic 1: Theme Selection

### US-001 — View available story themes
**As Mia,** I want to see big colourful buttons for each theme  
**So that** I can pick what kind of story I want  

**Acceptance Criteria:**
- Home screen shows 5 theme cards, full-width, easy to tap
- Each card has a large emoji, bright background colour, and short label
- Themes: 🐘 Animals & Sounds, 🎨 Colours, 🔢 Numbers, 🔷 Shapes, ❤️ Values
- No other UI clutter — just the 5 themes

### US-002 — Select a theme to start a story
**As Mia,** I want to tap a theme button and have a story begin  
**So that** I can start enjoying the story immediately  

**Acceptance Criteria:**
- Tap on any theme triggers story generation
- Loading state is shown (animated, child-friendly — e.g. bouncing bean)
- Story begins within 3–5 seconds

---

## Epic 2: Story Experience

### US-003 — View a story scene
**As Mia,** I want to see a big colourful picture with a few words  
**So that** I can follow along even though I can't read  

**Acceptance Criteria:**
- Full-screen AI-generated illustration (Nano Banana 2)
- 3–6 word caption in large, friendly font (Nunito or Fredoka One)
- Caption uses simple vocabulary appropriate for 2–5 year olds
- Image is always child-safe and theme-appropriate

### US-004 — Advance through the story by tapping
**As Mia,** I want to tap the screen to go to the next scene  
**So that** I control the pace of the story  

**Acceptance Criteria:**
- Tapping anywhere on the screen advances to the next scene
- Smooth transition animation between scenes
- Progress indicator (e.g. 3 of 5 dots) visible but unobtrusive

### US-005 — Experience a complete 5-scene story arc
**As Mia,** I want to experience a story with a beginning, middle, and end  
**So that** I get a satisfying story experience  

**Acceptance Criteria:**
- Every story has exactly 5 scenes
- Story arc: Intro → Scene 1 → Scene 2 → Lesson moment → The End
- Each scene has a unique illustration and caption
- The lesson moment reinforces the educational theme naturally

### US-006 — See a celebration at the end of the story
**As Mia,** I want to see something fun when the story finishes  
**So that** I feel rewarded for completing it  

**Acceptance Criteria:**
- End screen shows "The End! 🎉" with confetti animation
- "Read Another Story?" button appears prominently
- Tapping "Another Story?" returns to the home/theme selection screen

---

## Epic 3: Educational Content

### US-007 — Learn about animals and their sounds
**As Mia,** I want stories about animals that make their sounds  
**So that** I learn animal names and sounds in a fun way  

**Acceptance Criteria:**
- Stories feature 1–2 animals per scene
- Each animal is named simply ("The elephant says...")
- Sound is included in caption ("...TRUMPET!")
- Illustrations show the animal clearly

### US-008 — Learn colours through story
**As Mia,** I want stories that teach me colour names  
**So that** I can recognise and name colours  

**Acceptance Criteria:**
- Each scene features a prominent colour
- Caption names the colour clearly ("The BIG RED apple!")
- Illustrations use bright, saturated versions of each colour

### US-009 — Learn numbers 1–5 through story
**As Mia,** I want stories that count things with me  
**So that** I learn to count  

**Acceptance Criteria:**
- Story counts from 1 to 5 across the scenes
- Each scene introduces one number ("One fluffy bunny...")
- Number is displayed visually in the scene caption
- Images show the counted objects clearly

### US-010 — Learn shapes through story
**As Mia,** I want stories about shapes I see every day  
**So that** I recognise shapes in real life  

**Acceptance Criteria:**
- Shapes covered: circle, square, triangle, star, heart
- Each scene features one shape in a real-world context ("The pizza is a CIRCLE!")
- Illustrations clearly show the shape

### US-011 — Learn values like kindness and sharing
**As Mia,** I want stories about characters being kind and helpful  
**So that** I understand good values  

**Acceptance Criteria:**
- Stories feature characters demonstrating one value (sharing, kindness, helping, honesty, bravery)
- Situations are relatable (sharing toys, helping a friend)
- Language is warm, positive, and encouraging
- No scary or conflict-heavy scenarios

---

## Epic 4: Safety & Content Guardrails

### US-012 — Stories are always age-appropriate
**As Jose,** I want the app to only generate safe, appropriate content  
**So that** I can let Mia use it without worry  

**Acceptance Criteria:**
- AI temperature set to 0.3 (near-deterministic)
- Story structure is pre-defined (AI fills template, doesn't freestyle)
- Prompts include explicit negative constraints (no scary content, no violence, no adult themes)
- Image generation prompt always includes "child-friendly, 2-5 year old, cute cartoon"
- No free-form text input from user — theme selection only

### US-013 — Token budget prevents runaway API costs
**As Jose,** I want daily usage to be capped  
**So that** I don't get a surprise API bill  

**Acceptance Criteria:**
- Global daily token budget stored in Vercel KV
- Budget resets at midnight Manila time
- When budget is exhausted: friendly "Bedtime for StoryBean 🌙 Come back tomorrow!" screen
- Budget is configurable via environment variable

---

## Epic 5: Prompt Management (Langfuse)

### US-014 — Prompts are managed in Langfuse
**As Jose,** I want to iterate on story prompts without redeploying the app  
**So that** I can learn Langfuse and improve stories without touching code  

**Acceptance Criteria:**
- App uses Langfuse SDK to fetch prompts at runtime
- If LANGFUSE_PUBLIC_KEY is not set: app falls back to hardcoded prompts (app still works)
- Langfuse prompt names are documented in README
- README includes step-by-step: "How to connect your Langfuse account"

### US-015 — Prompts are version-controlled in Langfuse
**As Jose,** I want to track prompt versions and roll back if needed  
**So that** I can experiment safely  

**Acceptance Criteria:**
- Each prompt has a clear name in Langfuse (e.g. `storybean-scene-generation`, `storybean-image-prompt`)
- Langfuse SDK fetches the "production" labelled version
- Fallback prompts match the initial Langfuse prompt content exactly

---

## Backlog (Not in MVP)

- **Parent dashboard** — view stories generated, session history
- **Audio narration** — TTS reads scenes aloud (great for 2yo who can't read)
- **Filipino language mode** — Tagalog/Filipino word sprinkled in
- **Story history** — "read again" functionality
- **Parent controls** — lock to specific themes, set daily story limit
- **Offline mode** — pre-generate stories for offline use
- **Print mode** — export story as a PDF picture book

---

## Technical Notes

| Item | Decision |
|------|----------|
| Story text model | Gemini 2.5 Flash |
| Image model | Nano Banana 2 (`gemini-3.1-flash-image-preview`) |
| Prompt management | Langfuse (cloud) |
| Token budget | Vercel KV |
| Auth | None (no login) |
| Database | None (stateless) |
| Deployment | Vercel Hobby (free tier) |
| Image style | Cute cartoon, watercolour, bright colours, child-friendly |
| Story length | 5 scenes per story |
| Temperature | 0.3 (near-deterministic) |
