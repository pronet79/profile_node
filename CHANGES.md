# Changes: original design + selected new features

The original colours (violet `#7c5cff`), fonts and layout are unchanged. Only the items below were added.

## 1. Colours
Not changed. Everything new uses the existing `accent` violet, with emerald for success and live states, as the original did.

## 2. Dynamic availability badge
The hard-coded "Available for select projects" chip is now controlled from **Admin → Settings → Availability badge**:
- Status: Available (green, pulsing) · Limited (amber) · Fully booked (red) · Not taking projects (grey)
- Badge text, next opening date (shown when booked), and response time
- A live Kolkata clock with "online now", switched on and off automatically by your working hours (IST)
- The same status also appears in the hero terminal (`whoami`, `availability`) and in the Contact section.

Backend: `SiteSettings.availability` (model + Zod validation). The settings controller now merges nested objects, so saving one field never wipes the others.

## 3. Logo (juan-rojas.com style)
The name sits with the role stacked underneath, next to a "PM" monogram tile with a green online dot. Name and role come from Admin → Settings → Profile.

## 4. "A stack chosen for reliability, not novelty."
A `stack.json` code panel plus category cards. Hovering a category highlights it in the JSON and shows a plain-English explanation and its tools. Data comes from Admin → Skills.

## 5. "Let's build something serious."
A project brief builder:
- A live `POST /hire` JSON preview as the visitor types
- Project-type and timeline pills
- Copy-email, email and WhatsApp buttons
- Availability and time-zone overlap chips
- A 4-step "how it works" strip

It uses the same `/api/contact` endpoint. The timeline is appended to the message, so Admin → Messages needs no changes.

## 6. Command palette
Open it with ⌘K / Ctrl+K / `/`, the navbar ⌘K button, or the hero hint. It can jump to any section, open Projects or Blog, start a project, open WhatsApp, copy your email, open your CV, toggle the theme, and open GitHub or LinkedIn.

## 7. WhatsApp
- A floating button (bottom-right) that bobs gently, drifts up or down with scroll direction, and springs back when scrolling stops. It appears after the visitor scrolls past the hero, and the "Chat on WhatsApp" label shows once.
- A WhatsApp button in Contact, plus `whatsapp` in the terminal and the palette.
- **Admin → Settings → WhatsApp**: on/off, number (spaces, `+` and dashes are stripped automatically), button label, and pre-filled message. Everything stays hidden until it's enabled and a valid number is saved.

Backend: `SiteSettings.whatsapp` (model + validation).

## 8. Hero terminal
The interactive `guest@pradosh:~` console now sits inside the original floating, glowing terminal card, with the original red, yellow and green window dots. Commands: `help`, `whoami`, `stack`, `projects`, `availability`, `email`, `whatsapp`, `hire`, `clear`, and `sudo hire`.

## 9. Section order
Hero → Stats → **Services** → Projects → Skills → Experience → About → Certifications → Testimonials → Support CTA → Contact.

Services comes right after the stats so visitors learn what you build first, then see proof (Projects), then how (Skills) and your track record (Experience). The heading stays "Services engineered for real business outcomes." (with the full stop), centred.

## 10. New Work section
- The flagship case study now sits inside Projects as Problem → What I built → Outcome.
- It includes a **live architecture diagram** with animated violet data packets.
- If no project is marked Featured, the first project is used.
- Project cards get a cursor spotlight, the result metric shown first, and a one-line architecture strip (e.g. `React → Node.js → MongoDB → AWS`).
- The diagram also appears on each case-study page.

Backend: a new `Project.architectureFlow` field, plus an **Admin → Projects → "Architecture flow"** input. Example: `React admin -> Laravel API -> MySQL + Redis -> AWS S3`. If you leave it empty, the diagram is built automatically from the project's Technologies.

## Also fixed
- Admin forms support `placeholder` and `help` text.
- Light mode: headings inside cards were white on white, and the scrolled navbar stayed dark.
- The custom cursor no longer re-binds on every DOM change and no longer shows a stray ring at the top-left corner.
- New tests: `server/tests/unit.settings.test.js` covers validation, model defaults and the nested-merge controller.

## Deploy
No migration is needed. New fields have defaults and appear in the admin automatically. After deploying, open Admin → Settings, then set the availability status and enable WhatsApp with your number.
