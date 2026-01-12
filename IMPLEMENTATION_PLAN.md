# IMPLEMENTATION_PLAN.md

1. Add a `deleteDoneTodos` method to `src/lib/database.ts` that:
   - Calls `ensureReady`
   - Deletes all todos where `done = true`
   - Returns the number of deleted rows

2. Add a new handler for `DELETE /todos/done` in `src/lib/server.ts` that:
   - Accepts no request body or query params
   - Calls `deleteDoneTodos`
   - Returns `{ "deleted": <number> }` with HTTP 200

3. Register the new `DELETE /todos/done` route alongside existing todo routes under the same base path.

4. Add an automated verification step:
   - Either add a test that asserts deleting done todos
   - Or add a minimal script-based check that can be run non-interactively

5. Verify acceptance criteria from `specs/acceptance.md` are fully satisfied and no existing endpoints are broken.
