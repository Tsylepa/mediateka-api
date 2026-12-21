# Sort the list by rating

## Goal

Users can see their best-rated or worst-rated items first, without paging through the whole list.

## Behavior

Done when:

### Order

- The user can sort the list by rating in both directions: highest first and lowest first.
- A request to sort by rating without a direction puts the highest ratings first.
- Items without a rating come last in both directions.
- Items with the same rating go newest added first in both directions. So do the items without a rating.
- A request without sorting returns the list as it is now: newest added first.

### With the status filter and pages

- Sorting works together with the status filter and pages: the whole filtered list is sorted, then split into pages.
- Sorting keeps every item in the list, so the totals stay the same.

### Errors

- An unsupported sort field or direction returns 400, and the error says which parameter is wrong.
- A direction without a request to sort by rating returns 400, and the error explains why.

## Edge cases

- **Completed item without a rating:** it goes to the end, among the planned and in progress items.
- **No rated items in the result**, for example with the filter for planned items: the request succeeds, and the items go newest added first.
- **Same rating on both sides of a page boundary:** while the list does not change, each item appears on exactly one page.
- **Unknown query parameter:** it is still ignored, without an error.

## Out of scope

- Sorting by other fields: title, completion date, or date added from the oldest.
- Filtering by type. It is a separate task in `ROADMAP.md`.
- Filtering by rating, for example only 4 and higher.
- An error for unknown query parameters.
- Saving the chosen order for a user. Each request states it.
- Changes to the rules of the rating itself: who can set or remove it, and when.

## Open questions

None.
