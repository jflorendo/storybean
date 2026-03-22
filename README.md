# StoryBean

Interactive AI picture stories for children aged 2-5. Built with love for Mia.

## What it does

StoryBean generates short, safe, educational picture stories for toddlers. Pick a theme, tap through 5 beautifully illustrated scenes, and celebrate at the end. Every story is unique, age-appropriate, and joyful.

**Themes:** Animals & Sounds, Colours, Numbers, Shapes, Values

## Tech stack

- **Next.js 15** (App Router, TypeScript)
- **Tailwind CSS v4**
- **Google Generative AI** — Gemini 2.5 Flash (text) + Gemini 2.0 Flash (images)
- **Langfuse** — prompt management with hardcoded fallbacks
- **Vercel KV** — daily token budget tracking
- **Framer Motion** — animations
- **Fonts:** Nunito (body) + Fredoka (headings)

## Local setup

1. Clone the repo:
   ```bash
   git clone https://github.com/jflorendo/storybean.git
   cd storybean
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```

4. Run the dev server:
   ```bash
   npm run dev
   ```

## Environment variables

See `.env.example` for all variables. The only **required** variable is:

| Variable | Required | Description |
|----------|----------|-------------|
| `GOOGLE_AI_API_KEY` | Yes | Google AI Studio API key |
| `LANGFUSE_PUBLIC_KEY` | No | Langfuse public key (enables prompt management) |
| `LANGFUSE_SECRET_KEY` | No | Langfuse secret key |
| `LANGFUSE_BASE_URL` | No | Langfuse host (defaults to cloud.langfuse.com) |
| `KV_REST_API_URL` | No | Vercel KV URL (enables budget tracking) |
| `KV_REST_API_TOKEN` | No | Vercel KV token |
| `DAILY_TOKEN_BUDGET` | No | Max tokens per day (default: 50000) |

## Langfuse setup

The app works **without** Langfuse — it uses hardcoded fallback prompts. To enable Langfuse prompt management:

### Step 1: Create a Langfuse account

Sign up at [cloud.langfuse.com](https://cloud.langfuse.com) and create a new project.

### Step 2: Create prompts

Create three text prompts in your Langfuse project with these exact names:

#### `storybean-story-system`

System prompt for story generation:

```
You are StoryBean, a gentle storyteller for children aged 2-5 years old.
You create SHORT, SAFE, EDUCATIONAL stories with simple vocabulary.

RULES (never break these):
- Max 6 words per caption. Simple words only (no big words).
- Stories must be joyful, warm, and positive. Never scary.
- No violence, conflict, darkness, or anything inappropriate for a toddler.
- Always include an educational moment that teaches the theme naturally.
- Characters are always friendly animals, objects, or simple characters.
- End every story on a happy, encouraging note.
- Respond ONLY with valid JSON. No markdown, no explanation.
```

#### `storybean-scene-generation`

User prompt template (uses variables `{{theme}}` and `{{themeDescription}}`):

```
Create a 5-scene story for the theme: {{theme}}
Theme description: {{themeDescription}}

Return ONLY this JSON structure (no markdown, no explanation):
{
  "scenes": [
    {
      "id": 1,
      "caption": "short 3-6 word caption here",
      "imagePrompt": "detailed child-friendly image generation prompt"
    }
  ]
}

Story arc:
- Scene 1: Introduce a friendly character in a cheerful setting
- Scene 2: Character discovers something about {{theme}}
- Scene 3: Character explores {{theme}} further with wonder
- Scene 4: Educational moment — character (and child) learns something about {{theme}}
- Scene 5: Happy ending, character feels proud/happy

Image prompt style guide:
- Always start with: "Cute watercolour cartoon illustration, bright cheerful colours, child-friendly, 2-5 year old"
- Add: specific scene content
- Always end with: "no scary elements, simple shapes, soft edges, warm lighting"
```

#### `storybean-image-generation`

Image prompt template (uses variable `{{imagePrompt}}`):

```
cute watercolour cartoon, child-friendly, bright colours, no text, no scary elements. {{imagePrompt}}
```

### Step 3: Label prompts as "production"

In Langfuse, label each prompt version as **production** so the app fetches the correct version.

### Step 4: Add environment variables

Add `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, and `LANGFUSE_BASE_URL` to your `.env.local` or Vercel project settings.

### Fallback behaviour

If Langfuse credentials are not set or if fetching fails, the app automatically falls back to the hardcoded prompts (identical content). The app never crashes due to missing Langfuse configuration.

## Token budget

StoryBean tracks daily token usage via Vercel KV to prevent runaway API costs.

- Budget resets at midnight **Manila time** (Asia/Manila timezone)
- Default budget: 50,000 tokens/day (configurable via `DAILY_TOKEN_BUDGET`)
- When exhausted: shows a friendly "StoryBean is sleeping" screen
- If KV is not configured: budget tracking is skipped (no crash)

## Running tests

```bash
npm test              # Unit + integration tests
npm run build         # TypeScript + build check
```

## Deployment

Deploy to Vercel:

1. Connect your GitHub repo to Vercel
2. Add environment variables in Vercel project settings
3. Deploy — Vercel auto-detects Next.js

## Project structure

```
src/
  app/
    api/
      story/generate/     → POST: generate 5-scene story
      image/generate/     → POST: generate scene illustration
    story/[theme]/        → Story experience page
    page.tsx              → Home: theme selection
    layout.tsx            → Root layout with fonts
  components/
    ThemeCard.tsx          → Theme selection card
    SceneView.tsx          → Scene display with image + caption
    LoadingScreen.tsx      → Bouncing bean loading state
    EndScreen.tsx          → Confetti celebration
    BudgetExhaustedScreen.tsx → Friendly budget message
  lib/
    constants/themes.ts   → Theme definitions
    services/
      storyService.ts     → Story + image generation via Gemini
      budgetService.ts    → Daily token budget via Vercel KV
    prompts.ts            → Langfuse + fallback prompt management
    types/story.ts        → TypeScript interfaces
docs/
  user-stories.md         → User stories
```
