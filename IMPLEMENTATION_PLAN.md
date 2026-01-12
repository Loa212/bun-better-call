1. Re-read `specs/*.md` and inspect existing todo routes in `src/lib/server.ts` plus database patterns in `src/lib/database.ts` to confirm the `/api` base path, todo naming, and response conventions.
2. Add a `deleteDoneTodos` (or similarly named) method in `src/lib/database.ts` that deletes all rows with `done = true`, returns the number deleted, and calls `ensureReady` before querying.
3. Create a `DELETE /todos/done` endpoint in `src/lib/server.ts` with no body/query validation, call the new database method, and return `{ "deleted": <number> }` with 200.
4. Register the new endpoint in the router alongside existing todo endpoints under the same base path.
5. Manually verify with a local request (e.g. `curl -X DELETE /api/todos/done`) that the response is `200 OK` and the JSON body reflects the deleted count, including when there are zero done todos.
