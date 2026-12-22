# Filter the list by type

## Goal

Users can see only their books, movies, series or games, without paging through the whole list.

## Behavior

Done when:

### Filter

- The user can ask for the list of one type: book, movie, series or game.
- The type is matched without regard to case: `book`, `Book` and `BOOK` give the same list.
- A request without a type returns items of all types, as now.

### With the status filter, sorting and pages

- The type and status filters work together: an item must match both. For example, `type=book&status=completed` returns only completed books.
- Both filters are applied first. Then the list is sorted, newest added first or by rating, and split into pages.
- The totals count the items after both filters.

### Errors

Each of these returns 400. The error names the `type` parameter and lists the supported types: book, movie, series and game.

- an unsupported type, such as `podcast`;
- an empty type: `type=`;
- a type with spaces around it, such as `type= book`;
- a type given more than once, even with the same value: `type=book&type=book`.

## Edge cases

- **No items of the type:** the request succeeds with an empty list and totals of zero.
- **Status in another case:** the status is still matched with case, so `status=Completed` returns 400 as now.
- **Unknown query parameter:** it is still ignored, without an error. Only `type` becomes a known parameter.
- **Parameter name in another case:** only `type` in lower case is the filter. `Type=book` and `TYPE=book` are unknown parameters, so the list has all types.

## Out of scope

- Several types in one request.
- Matching the status without regard to case.
- An error for unknown query parameters.
- The number of items of each type, and other statistics.
- New types, such as podcasts or comics, and any other change to the types.
- Search by title, and other new filters or sort orders.
- Saving the chosen filter for a user. Each request states it.

## Open questions

None.
