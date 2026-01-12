1. Review `specs/*.md` and existing todo routing in `src/lib/server.ts` to confirm the base path and endpoint shape expected for `DELETE /todos/done`.
2. Add a `deleteDoneTodos` (or similar) method in `src/lib/database.ts` that deletes all rows with `done = true`, returns the deleted row count, and uses `ensureReady`.
3. Create a `DELETE /todos/done` endpoint in `src/lib/server.ts` with no body/query validation, returning `{ deleted: <number> }`, and register it in the router under the same base path.
4. Manually verify with a local request (e.g. `curl -X DELETE /api/todos/done`) that the response is `200 OK` and the JSON body reflects the deleted count, including when there are zero done todos.
