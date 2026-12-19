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
