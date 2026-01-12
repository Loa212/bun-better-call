1. Review existing todo endpoints and database patterns in `src/lib/server.ts` and `src/lib/database.ts` to mirror routing/base path conventions and response shapes.
2. Add a database helper in `src/lib/database.ts` that deletes all rows where `done = true` and returns the count of deleted todos.
3. Add a `DELETE /todos/done` endpoint in `src/lib/server.ts` that calls the new database helper and returns `{ "deleted": <number> }`, then register it in the router.
4. Validate behavior with a local request (e.g., `curl -X DELETE /api/todos/done`) to confirm 200 response and correct JSON payload when zero or more done todos exist.
