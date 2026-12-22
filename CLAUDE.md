# mediateka-api

## Docs

- `PRD.md`: what the product does, its business rules and its open questions. Read it before you add or change a feature, a validation limit, or anything about statuses, ratings, completion dates, sessions or access to items. If the task depends on an open question, ask the user.
- `ROADMAP.md`: read it when you choose the next task, and when you start or finish a task from it.
- `specs/`: one specification per feature. Read the feature's file before you plan, build, change or review that feature.
- `docs/openapi.yaml`: the OpenAPI description of the API. When you add, change or remove an endpoint, update it in the same change.

## Reuse these

Extend these before you write a new helper or schema.

| Need                                      | Use                                                                      | File                                                     |
| ----------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------- |
| Validate a body, query or params          | `validate({ body, query, params })`                                      | `src/middleware/validate.ts`                             |
| Require a session                         | `authenticate`                                                           | `src/middleware/authenticate.ts`                         |
| Get the current user in a controller      | `getAuthUser(res)`                                                       | `src/middleware/authenticate.ts`                         |
| Read, set or clear the session cookie     | `readSessionToken`, `setSessionCookie`, `clearSessionCookie`             | `src/middleware/authenticate.ts`                         |
| Work out status, rating and `completedAt` | `applyCompletionRule(current, changes, now)`                             | `src/media/completion-rule.ts`                           |
| Hash a session token                      | `hashToken`                                                              | `src/helpers/hash-token.ts`                              |
| Validate media fields                     | `ratingSchema`, `mediaTypeSchema`, `mediaStatusSchema`                   | `src/media/media.schema.ts`                              |
| Validate media requests                   | `createMediaSchema`, `updateMediaSchema`, `listMediaQuerySchema`         | `src/media/media.schema.ts`                              |
| Validate an `:id` param                   | `mediaIdParamsSchema`                                                    | `src/media/media.schema.ts`                              |
| Validate credentials                      | `registerSchema`, `loginSchema`                                          | `src/auth/auth.schema.ts`                                |
| Return an error                           | throw `createError(status, message)` from `http-errors`, or a `ZodError` | formatted by `src/middleware/error-handler.ts`           |
| Access the database, settings or log      | `prisma`, `env`, `logger`                                                | `src/db/prisma.ts`, `src/config/env.ts`, `src/logger.ts` |

## Checks

Run all three after a change:

```sh
npm run typecheck
npm run lint
npm run format:check
```

## Git

Work only on `main`: commit and push to it directly, without feature branches or pull requests.

## Gotchas

- **Node version:** use Node 24. On Node 20 the three checks pass, but `better-sqlite3` does not load, so the app cannot run. If `node -v` shows an older version, look for another installation, such as `/usr/local/bin/node`, and put its directory first in `PATH`.
- **Data loss:** `npm run db:reset` deletes everything in `dev.db`. Get the user's approval first.
- **Test database:** the Vitest global setup deletes `test.db` and applies the migrations to a new one. The router tests delete all users before each test.
- **Validated input:** `validate` replaces `req.body`, but puts the parsed query and params in `res.locals.query` and `res.locals.params`. `req.query` and `req.params` keep the raw strings.
- **Item ownership:** put `userId` in the `where` of every media query. Another user's item must give the same 404 as a missing one.
- **Completion state:** the database has no constraints on the rating range or on the link between status, rating and `completedAt`. Send every write of these fields through `applyCompletionRule`. `prisma/seed.ts` has its own copy of the rule: update both.
- **Unknown fields:** body schemas are strict and return 400. `listMediaQuerySchema` is not strict: it drops unknown parameters, so `GET /media?search=dune` returns all items.
- **TypeScript without a build:** Node runs the `.ts` files directly. Import with the `.ts` extension, use `import type` for types, and use only erasable syntax (union types in place of `enum`, explicit fields in place of parameter properties).
- **Generated client:** import Prisma types and enums from `generated/prisma/`, not from `@prisma/client`. Git ignores this directory; change `prisma/schema.prisma` instead.
