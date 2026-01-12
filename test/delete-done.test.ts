import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import net from "node:net";

const defaultDatabaseUrl = "postgres://postgres:postgres@localhost:5432/todos";
const databaseUrl = Bun.env.DATABASE_URL ?? defaultDatabaseUrl;
if (!Bun.env.DATABASE_URL) {
	Bun.env.DATABASE_URL = databaseUrl;
}

const hasDatabase = await new Promise<boolean>((resolve) => {
	const parsed = new URL(databaseUrl);
	const socket = net.connect({
		host: parsed.hostname,
		port: Number(parsed.port || "5432"),
	});
	const finalize = (result: boolean) => {
		socket.removeAllListeners();
		socket.end();
		resolve(result);
	};
	socket.setTimeout(500);
	socket.once("connect", () => finalize(true));
	socket.once("error", () => finalize(false));
	socket.once("timeout", () => finalize(false));
});

let router: typeof import("../src/lib/server").router | undefined;
let todoDb: typeof import("../src/lib/database").todoDb | undefined;

const describeMaybe = hasDatabase ? describe : describe.skip;

describeMaybe("DELETE /api/todos/done", () => {
	beforeAll(async () => {
		if (!hasDatabase) {
			return;
		}
		({ router } = await import("../src/lib/server"));
		({ todoDb } = await import("../src/lib/database"));
	});

	afterAll(async () => {
		if (todoDb) {
			await todoDb.close();
		}
	});

	it("deletes done todos and returns the count", async () => {
		if (!router || !todoDb) {
			throw new Error("Todo database is not available for testing.");
		}
		await todoDb.createTodo(
			"Delete done test",
			"done todo",
			true,
		);
		const pendingTodo = await todoDb.createTodo(
			"Keep todo",
			"not done todo",
			false,
		);

		const todosBefore = await todoDb.getTodos();
		const doneCountBefore = todosBefore.filter((todo) => todo.done).length;

		const response = await router.handler(
			new Request("http://localhost/api/todos/done", { method: "DELETE" }),
		);

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ deleted: doneCountBefore });

		const todosAfter = await todoDb.getTodos();
		const doneTodosAfter = todosAfter.filter((todo) => todo.done);
		const pendingTodoAfter = todosAfter.find(
			(todo) => todo.id === pendingTodo.id,
		);

		expect(doneTodosAfter.length).toBe(0);
		expect(pendingTodoAfter).toBeDefined();

		await todoDb.deleteTodo(pendingTodo.id);
	});
});
