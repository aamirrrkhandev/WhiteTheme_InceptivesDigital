# Inceptives Digital — White Theme

Marketing site for [Inceptives Digital](https://inceptivesdigital.com). Static Astro site, white theme, deployed for Vercel.

## Stack

- Astro 5, static output
- Tailwind CSS 4
- Embla Carousel for homepage sliders
- Lenis for desktop smooth scroll
- Sharp for images
- Sitemap via `@astrojs/sitemap`
- Vercel adapter

Production origin is `https://inceptivesdigital.com`.

## Scripts

```bash
npm install
npm run dev       # http://localhost:4321
npm run build
npm run preview
npm run verify
```

Copy `.env.example` to `.env` for the lead form:

- `PUBLIC_TURNSTILE_SITE_KEY` — Cloudflare Turnstile site key
- `TURNSTILE_SECRET_KEY` — Turnstile secret
- `ZAPIER_WEBHOOK_URL` — validated leads webhook

## Layout

Shared chrome lives in `src/layouts/BaseLayout.astro`, `src/components/layout/Header.astro`, and `src/components/layout/Footer.astro`. Navigation labels and mega-menu links are in `src/data/navigation.ts`. Page width uses `.site-container`.

Header, mega menu, and footer links use `#0047cc`.

## Site map

| Route | What it is |
| --- | --- |
| `/` | Homepage |
| `/artificial-intelligence` | AI practice page |
| `/artificial-intelligence/*` | One page per AI mega-menu item. These use the AI practice layout. |
| `/services` | Services practice page |
| `/services/*` | One page per Services mega-menu item. These use the Services layout. |
| `/platforms` | Platforms practice page |
| `/platforms/*` | One page per Platforms mega-menu item. These use the Platforms layout. |
| `/industries` | Industries practice page |
| `/industries/*` | One page per Industries mega-menu item, plus `/industries/ai-in-legal-tech`. |
| `/insights` | Insights |
| `/company` | Company |
| `/careers` | Careers |
| `/about-us` | About |

There is no `/blog` page. Homepage article links go to `/insights`.

### Homepage

Hero title is three lines on laptop and desktop: “AI-Enabled Digital Engineering / for the Evolving / Enterprises”. The “Our AI Services” row is text only.

Sections, in order: headlines, client logos, ambition banner, services slider, industry accordion, operational AI, case studies, accolades, engineering journey, platforms, engineering principles, careers banner, insights grid, capabilities, and the contact form.

Slider arrows on services, case studies, accolades, and engineering principles move a full card.

### Long-form AI service pages

These pages use their own copy, meta title, and meta description. Content is in `src/data/ai-service-pages/` and rendered by `src/components/pages/AiServicePage.astro`.

- `/ai-development`
- `/ai-agent-development`
- `/ai-chatbot-development-services`
- `/generative-ai-development-company`
- `/ai-automation-services`
- `/ai-mvp-development`
- `/ai-app-development-services`
- `/system-integration-api-automation`
- `/business-process-automation`
- `/rpa-development-services`
- `/llm-development-services`
- `/ai-integration-services`
- `/rag-development-services`
- `/healthcare-ai-development-services`
- `/ai-development-for-hr`
- `/fintech-ai-development-services`
- `/ecommerce-ai-development-services`
- `/real-estate-ai-solutions`
- `/education-ai-development-services`
- `/logistics-ai-development-services`
- `/industries/ai-in-legal-tech`

`scripts/build-ai-doc-pages.mjs` rebuilds those JSON files and route files from the exported AI document.

## Project folders

```
src/pages/            routes
src/components/       layout, homepage sections, shared page bodies
src/data/             navigation and AI service copy
src/layouts/          base document
src/styles/           global CSS and tokens
public/               images, video, icons
```

Images are WebP. Homepage and practice heroes use a poster frame plus a desktop-only video.
