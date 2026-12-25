# TerraLearn learning app (`apps/learn`)

Accounts for parents, children, schools, teachers and organisations: sign-up, log-in, the setup questions after sign-up, and each person's dashboard. It uses Better Auth and Prisma on the `lms` Postgres schema (`packages/auth`, `packages/db`, `packages/lms`) and never reads the website's Payload tables.

## Pages

| Path | What it is |
| --- | --- |
| `/sign-up` | Choose Parent, School or Teacher, or Organisation, then a short form. `?type=parent`, `?type=school` or `?type=org` preselects the type |
| `/log-in`, `/log-in/learner` | Grown-ups log in with email; children with their learner code (TL-XXXXXX) |
| `/forgot-password`, `/reset-password` | Password reset by email link |
| `/join?code=…` | A teacher's invite link; opens sign-up with the code filled in |
| `/welcome` | Setup questions after sign-up (children and subjects; school levels and size; organisation type, states, goals and reach; spreadsheet upload; teacher invites). `?step=` reopens one step |
| `/dashboard` | The right dashboard for each role |

## Run it locally

```bash
cp .env.example .env.local   # then fill in DATABASE_URL and BETTER_AUTH_SECRET
pnpm db:migrate:deploy       # from the repository root
npx next dev --port 3001     # from apps/learn
```

The choices shown in sign-up (classes, subjects, Nigerian states, school sizes and so on) live in `packages/lms/src/signup-options.ts`.

## Putting it online (Vercel)

The learning app is its own Vercel project, next to the website's, at
`learn.terralearn.org`.

1. **Back up the database first.** In Neon, create a branch of production
   (for example `backup-before-learn-2026-12`). The first deploy adds the
   `lms` tables; it never touches the website's tables.
2. **New Vercel project** from the same GitHub repository, with
   **Root Directory** `apps/learn`. Vercel finds Next.js and pnpm by itself
   and runs `vercel-build`, which applies the `lms` database migrations on
   production deploys and then builds.
3. **Environment variables** (Production):

   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | The website's Neon connection string, with `&schema=lms` added at the end |
   | `BETTER_AUTH_SECRET` | A new random secret (`openssl rand -hex 32`), not the website's |
   | `BETTER_AUTH_URL` | `https://learn.terralearn.org` |
   | `NEXT_PUBLIC_APP_URL` | `https://learn.terralearn.org` |
   | `NEXT_PUBLIC_WEBSITE_URL` | `https://www.terralearn.org` |
   | `RESEND_API_KEY` | The same key as the website's |
   | `EMAIL_FROM` | The same sender as the website's |
   | `COOKIE_DOMAIN` | `.terralearn.org` |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional, for "Continue with Google"; the redirect address is `https://learn.terralearn.org/api/auth/callback/google` |

4. **Domain:** add `learn.terralearn.org` to the project (Settings →
   Domains) and create the DNS record Vercel shows.
5. **On the website,** point the header's "Sign up / Log in" button to
   `https://learn.terralearn.org/sign-up` (/admin → Navigation), and the
   Pricing button when ready (/admin → Pricing page).
