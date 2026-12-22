# Mediateka: product requirements

## Product

Mediateka is a REST API for a personal list of books, movies, series and games. Each user is one person who keeps their own list. Users do not see each other's items. There is no frontend.

This is a learning project with fictional data.

## Main features

- **Account:** register, log in, log out, get the current user.
- **Items:** create, view, edit and delete an item. An item has a title, a type, a status, a rating and a completion date.
- **List:** view items page by page, newest first or sorted by rating, with optional filters by status and by type.

## Business rules

### Confirmed by the product owner

- Each user is one person with one personal list, and sees only their own items.
- A rating is a whole number from 1 to 5.
- Only completed items have a rating.
- The list can be sorted by rating, highest first (the default) or lowest first. Items without a rating come last in both directions. Items with the same rating go newest added first.
- An unsupported sort field or direction, or a direction without sorting, gives an error.
- The list can be filtered by one type at a time. The type value is matched without regard to case; the parameter name is not. The type and status filters work together.
- An unsupported, empty or repeated type, or a type with spaces around it, gives an error that lists the supported types.

### Taken from the code, not confirmed

These rules describe how the product works now. The owner has not said whether they are intended.

Items:

- The type is book, movie, series or game.
- The status is planned, in progress or completed. A new item is planned by default.
- Any change of status is allowed.
- A rating is optional for a completed item. It can be changed, but not removed while the item stays completed.
- The server sets the completion date when an item becomes completed. The date does not change while the item stays completed, and the user cannot set it.
- When an item is no longer completed, its rating and completion date are deleted.
- A title has 1 to 100 characters.
- Two items can have the same title and type.
- Deletion is permanent.
- Another user's item looks the same as an item that does not exist.
- A list page has 20 items by default and 100 at most.

Accounts:

- One email address has one account. Upper and lower case are the same.
- A password has at least 8 characters.
- Registration also logs the user in.
- A session ends 7 days after login. Activity does not extend it.
- A user can have several sessions. Logging out ends only the current one.

## Open questions

1. **Direction:** Will there be a web or mobile client? What is the next feature?
2. **Leaving "completed":** Is it right to delete the rating and the completion date? How should a repeat reading, viewing or playthrough work?
3. **Completion date:** Can users set or correct it, for example for a book they read last year?
4. **Rating:** Must a completed item have one? Can users remove it and keep the item completed?
5. **Statuses:** Are "dropped" and "on hold" needed? Is any change of status allowed?
6. **Duplicates:** Can a list have two items with the same title and type?
7. **List:** Which other filters and sort orders, search or statistics are needed? Should an unknown query parameter give an error? It is ignored now.
8. **Deletion:** Is it permanent, or do users need to restore items?
9. **Administrator:** Is this role needed? There are no roles now.
10. **Accounts and limits:** Are the 7-day session, the 8-character password and the 100-character title intended? Are password recovery and account deletion needed?
