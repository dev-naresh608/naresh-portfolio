# Naresh Chaudhary, Portfolio

My personal site: [dev-naresh608.web.app](https://dev-naresh608.web.app)

It has a short intro, my work experience, three projects (SupplyNest, Novexa, EdgeSync), skills, education, a contact form, a web version of my resume and a longer write-up on how SupplyNest's backend is built.

## Stack

- React 19 and React Router 7
- Vite 8
- Tailwind CSS 4
- Motion for animation (loaded as a separate chunk) and Lenis for smooth scrolling
- EmailJS for the contact form
- Hosted on Firebase Hosting

## UI styles

A "Style" button (on the right edge) switches the whole site between six looks: Classic, Water, Brutal, Glass, Soft (neumorphism) and Aurora. Each switch plays its own full-screen effect, and the choice is remembered in the browser.

- `src/lib/theme.js` holds the list of styles and the current choice.
- `src/themes.css` has one block per style, keyed on `<html data-theme="...">`. It re-points the colour tokens and restyles shared pieces (`.surface` cards, `.site-header`, the dark Projects panel, buttons, chips, form fields).
- `ThemeBackdrop`, `ThemeTransition` and `ThemeDock` in `src/components/layout/` draw the animated backgrounds, the switch effects and the button.

To add a style: add an entry to `THEMES` in `theme.js`, a block in `themes.css`, and (optionally) a backdrop and a switch effect.

Every animation respects the visitor's "reduce motion" setting: the intro, smooth scrolling, parallax and the custom cursor switch off, and content simply appears.

## Running it locally

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm run build    # production build into dist/
npm run preview  # serve the build locally
npm run lint     # oxlint
```

## Where things live

```
src/
  config/site.config.js     links, contact details, resume path, EmailJS keys
  data/                     all page content (experience, projects, skills, education, resume)
  components/layout/        navbar, footer, page layout
  components/sections/      home page sections
  components/common/        shared Section wrapper, scroll handling
  pages/                    Home, Resume, SupplyNest case study, 404
  services/email.service.js EmailJS call with a 12 second timeout
public/
  Naresh_Resume.pdf         the file people download from the site
  og-image.png              image shown when the site link is shared
  favicon.*, apple-touch-icon.png   NC monogram icons
```

To change text on the site, edit the files in `src/data/`. Links, email, phone and location are in `src/config/site.config.js`.

## Updating the resume

1. Replace `public/Naresh_Resume.pdf` with the new PDF (keep the same file name so old links keep working).
2. Update `src/data/resume.js` and `src/data/experience.js` so the `/resume` page matches the PDF.

Visitors download it as `Naresh_Chaudhary_Resume.pdf`.

## Contact form

The form sends through EmailJS. The keys can come from environment variables (copy `.env.example` to `.env`), otherwise the defaults in `site.config.js` are used:

```env
VITE_EMAILJS_SERVICE_ID=
VITE_EMAILJS_TEMPLATE_ID=
VITE_EMAILJS_PUBLIC_KEY=
```

The EmailJS template should use `from_name`, `from_email`, `reply_to` and `message`. The form also has a hidden honeypot field, client-side validation and a 15 second cooldown after a successful send.

These are EmailJS public keys, which are meant to be used in the browser. Restrict allowed origins in the EmailJS dashboard.

## Routes

| Path | Page |
| --- | --- |
| `/` | Home |
| `/resume` | Web version of the resume |
| `/projects/supplynest` | SupplyNest case study |
| `/Naresh_Resume.html` | Redirects to `/resume` (old link) |
| anything else | 404 page |

`firebase.json` rewrites every other path to `index.html` so client-side routes work on refresh.

## Deploying

The site is hosted on Firebase Hosting (project `naresh-firebase`, site `dev-naresh608`):

```bash
npm run build
firebase deploy --only hosting
```

`firebase.json` also redirects the old resume link, caches the hashed files in `dist/assets/` for a year and serves pages with `no-cache`, so a new deploy shows up straight away.

## Contact

- Email: dev.naresh608@gmail.com
- GitHub: [dev-naresh608](https://github.com/dev-naresh608)
- LinkedIn: [naresh608](https://www.linkedin.com/in/naresh608)
