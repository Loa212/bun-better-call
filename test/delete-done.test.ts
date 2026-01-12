import { beforeEach, describe, expect, it } from "bun:test";
import { createTodoRouter } from "../src/lib/todo-router";
import { InMemoryTodoStore } from "./helpers/in-memory-todo-store";

describe("DELETE /api/todos/done", () => {
	let store: InMemoryTodoStore;
	let router: ReturnType<typeof createTodoRouter>;

	beforeEach(() => {
		store = new InMemoryTodoStore();
		router = createTodoRouter(store);
	});

	it("deletes done todos and returns the count", async () => {
		await store.createTodo("Delete done test", "done todo", true);
		const pendingTodo = await store.createTodo(
			"Keep todo",
			"not done todo",
			false,
		);

		const todosBefore = await store.getTodos();
		const doneCountBefore = todosBefore.filter((todo) => todo.done).length;

		const response = await router.handler(
			new Request("http://localhost/api/todos/done", { method: "DELETE" }),
		);

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ deleted: doneCountBefore });

		const todosAfter = await store.getTodos();
		const doneTodosAfter = todosAfter.filter((todo) => todo.done);
		const pendingTodoAfter = todosAfter.find(
			(todo) => todo.id === pendingTodo.id,
		);

		expect(doneTodosAfter.length).toBe(0);
		expect(pendingTodoAfter).toBeDefined();
	});

	it("returns deleted 0 when no done todos exist", async () => {
		await store.createTodo("Keep todo", "not done todo", false);

		const response = await router.handler(
			new Request("http://localhost/api/todos/done", { method: "DELETE" }),
		);

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ deleted: 0 });

		const todosAfter = await store.getTodos();
		expect(todosAfter.length).toBe(1);
		expect(todosAfter[0]?.done).toBe(false);
	});
});
