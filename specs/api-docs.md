# API documentation

## Goal

Anyone can learn what the API does and try it from a browser, without reading the code or using `curl`. The description stays true as the API changes.

## Behavior

Done when:

### Access

- `/docs` shows the Swagger UI page.
- `/docs/openapi.yaml` returns the OpenAPI description, the same one that is in the repository at `docs/openapi.yaml`. It can be downloaded and imported into another client, such as Postman.
- Both addresses open without a session, in every environment, including production.
- The page works without internet access.
- The start of the page warns that "Try it out" sends real requests and that deletion is permanent.

### Description

- It covers all 9 existing endpoints: register, log in, log out and get the current user; list, create, view, edit and delete items.
- Each endpoint has examples, limits and its own possible errors.
- The introduction describes, once, the errors that any request can cause (500, and 404 for an unknown route) and their format. Endpoints do not repeat them.
- The introduction says that production needs HTTPS for the session to work.
- The login example uses the demo user from `README.md`. The registration example uses a different email address, so that it does not fail with 409 because of the demo user.
- It states what the API does now, including the rules that `PRD.md` lists as not confirmed. Those rules carry no "may change" mark.
- It is in English.

### Try it out

- "Try it out" works for every endpoint, including those that change data.
- Requests are real and go to the server that serves the page.
- After a login from the page, the next requests from the page act as that user.

### Staying in sync

- `npm test` fails when the set of endpoints in the code differs from the set in the description. `/docs` and `/docs/openapi.yaml` are not part of the API: the description leaves them out and the test ignores them.
- The Docs section of `CLAUDE.md` has a line for `docs/openapi.yaml`: when an endpoint is added, changed or removed, update the description in the same change.
- `README.md` briefly mentions `/docs`.

## Edge cases

- **No session:** the page and the description still open. Requests that need a session return 401, as they do outside the page.
- **Demo data not loaded:** login with the example returns 401. The user registers first or enters their own credentials.
- **Production over plain HTTP:** login from the page succeeds, but the next requests can return 401 because the browser does not keep the session cookie. This is expected.
- **Endpoint added, removed or renamed in only one place:** `npm test` fails, whether the code or the description is behind.
- **Difference in fields, limits or responses:** `npm test` does not detect it. The author of the change is responsible for it.
- **Surprising rules:** the description states them. For example, an item that leaves "completed" loses its rating and completion date, a rating cannot be removed while the item stays completed, and the list ignores unknown query parameters.
- **Odd API behavior found while writing the description:** describe it as it is and report it to the user.

## Out of scope

- Changes to the behavior of existing endpoints, including the protection of the session cookie.
- Sorting by rating and filtering by type. Those are separate tasks in `ROADMAP.md`, and each updates the description itself.
- Answers to the open questions in `PRD.md`.
- Automatic checks of fields, limits and responses against the description.
- API versions such as `/v1`, client generation, a custom page design and translations.

## Open questions

None.
