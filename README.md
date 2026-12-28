# Weekday Commissioner Demo

Interactive Vite/React prototype for the commissioner, registration, assignment-email, and enrollment flows.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

The Resend-backed email flow requires the environment values documented in `.env.example`. Local registration records are written to `data/registrations.json`, which is intentionally ignored by Git.

## Build

```bash
npm run build
```

## Design system

Run `npm run storybook` for the token catalog, registration controls and the Overview Summary card. Run `npm run build-storybook` to produce a static Storybook.

Edit `src/design-system/tokens.css` to change the design system. It contains the five variable collections imported from the [Overview template](https://www.figma.com/design/JApFYypWGUMe1McYOK1rNN/Weekday-commissioner?node-id=301-1515). CSS names follow the collection and variable path. For example, Custom/Text/Primary uses `--wc-color-custom-text-primary`, which references `--wc-color-primitive-custom-slate-800` in light mode. The app imports this stylesheet and the catalog reads it directly. Changes to Figma require an explicit review and update in code.

Light colors and desktop typography are the defaults. Set `data-wc-theme="dark"` or `data-wc-type="mobile"` on the document element to select the corresponding Figma modes. Storybook exposes both as toolbar controls. The existing registration screens retain their original brand styling.

### Spring 2027 registration demo

Use Node 24 and `npm run dev`, then open `/?flow=registration`. Use fictional details only. Email and Google are simulated identities, the waiver is sample copy, and the checkout offers simulated Google Pay and approved/declined cards. No payment provider or email verification is involved. The $40 fee includes the team shirt. Adding a name costs $10.

Drafts, demo sign-in state and private replies use browser storage. The Vite development API stores the Spring demo separately from legacy invitations in `~/.weekday-spring27-test.sqlite`. Set `WC_SPRING_DB=:memory:` before starting Vite for disposable testing. The shared feed requires a completed registration token. Help and approval requests are recorded without notification delivery or an approval processor. Rosters, game results and team availability are examples. Run `node --test server/spring.test.mjs` for isolated checkout and feed tests.

### Preapproved coach demo

In the Spring registration flow, use `coach@example.com` for a new coach or `returning.coach@example.com` to start from a sample prior team. Other addresses follow the commissioner request path. Use `coach+test@example.com` or another fresh suffix for a separate draft. The preapproval list is a local fixture and grants no live permissions.

The draft is saved per address in this browser. No active team, player registration, charge or live placement policy is created. Invitations open the user's email client with a Bcc list. The coach sends them and receives replies directly. The registration flow map at `/?flow=registration&preview=map` disables email handoff and persistence.

Optional AI suggestions use `OPENAI_API_KEY` in `.env.local` on localhost after restarting Vite. Only the theme is submitted. Names and badge combinations fall back to local examples without a key. Badge artwork uses local icons and initials or a coach-uploaded image.
