# Portfolio

My personal portfolio site, built with Next.js and TypeScript. It covers my experience, projects and skills, with a focus on smooth, scroll-driven motion.

## Features

- **Stacked sections.** Each section slides over the previous one as you scroll, and the covered section dims and scales back slightly.
- **Smooth scrolling** with [Lenis](https://github.com/darkroomengineering/lenis), plus a quick fade for long jumps from the nav so sections don't fly past each other.
- **Pinned experience panel.** It stays in place while you scroll through each role, with a progress bar and a light that circles the card's border.
- **Project drawers.** Every project card opens a side panel with the problem, my role, the approach and the stack.
- **Scroll-linked details:** text that lights up word by word, counters that tick up, a typed intro and an auto-advancing carousel.
- **Toolkit cards** with brand icons and tooltips showing where I used each tool.
- Responsive down to small phones, and it respects `prefers-reduced-motion`.

## Tech stack

- [Next.js 14](https://nextjs.org/) (App Router) and React 18
- TypeScript
- Plain CSS with custom properties: no UI library
- [Lenis](https://github.com/darkroomengineering/lenis) for smooth scrolling
- [Simple Icons](https://simpleicons.org/) for brand logos
- [Fontsource](https://fontsource.org/) to self-host the Syne typeface

## Project structure

```
app/
  layout.tsx      fonts and page metadata
  page.tsx        page layout and sections
  globals.css     all styles and animations
components/
  Interactive.tsx nav, carousel, experience panel, project grid, drawers
  Motion.tsx      smooth scrolling, scroll-linked effects, typewriter, counters
  ToolLogo.tsx    brand icons for the toolkit section
  Icon.tsx        small inline SVG icons
lib/
  data.ts         all site content (text, projects, skills, links)
public/           resume PDF
```

All the content lives in `lib/data.ts`, so updating the site rarely means touching a component.

## Running locally

Requires Node.js 18.17 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

To check a production build:

```bash
npm run build
npm start
```

## Contact

- Email: vaishnavibhairishetty@gmail.com
- LinkedIn: [linkedin.com/in/vaishnavibhairishetty](https://www.linkedin.com/in/vaishnavibhairishetty)
- GitHub: [github.com/vbhairishetty](https://github.com/vbhairishetty)
