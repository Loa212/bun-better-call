import { createEndpoint, createRouter } from "better-call";
import { z } from "zod";
import { type Todo } from "./database";

export interface TodoStore {
	createTodo(
		title: string,
		description?: string,
		done?: boolean,
	): Promise<Todo>;
	getTodos(filter?: string): Promise<Todo[]>;
	getTodoById(id: string): Promise<Todo | undefined>;
	updateTodo(
		id: string,
		updates: {
			title?: string;
			description?: string;
			done?: boolean;
		},
	): Promise<Todo | undefined>;
	deleteTodo(id: string): Promise<boolean>;
	deleteDoneTodos(): Promise<number>;
}

export const createTodoRouter = (store: TodoStore) => {
	const createTodo = createEndpoint(
		"/todo",
		{
			method: "POST",
			body: z.object({
				title: z.string(),
				description: z.string().optional(),
				done: z.boolean().optional().default(false),
			}),
		},
		async (ctx): Promise<Todo> => {
			return await store.createTodo(
				ctx.body.title,
				ctx.body.description,
				ctx.body.done,
			);
		},
	);

	const getTodos = createEndpoint(
		"/todos",
		{
			method: "GET",
			query: z.object({ filter: z.string().optional() }),
		},
		async (ctx): Promise<Todo[]> => {
			return await store.getTodos(ctx.query.filter);
		},
	);

	const getTodo = createEndpoint(
		"/todo",
		{
			method: "GET",
			query: z.object({
				id: z.string(),
			}),
		},
		async (ctx): Promise<Todo> => {
			const todo = await store.getTodoById(ctx.query.id);
			if (!todo) {
				throw new Error("Todo not found");
			}
			return todo;
		},
	);

	const deleteTodo = createEndpoint(
		"/todo",
		{
			method: "DELETE",
			query: z.object({
				id: z.string(),
			}),
		},
		async (ctx): Promise<{ success: boolean }> => {
			const deleted = await store.deleteTodo(ctx.query.id);
			if (!deleted) {
				throw new Error("Todo not found");
			}
			return { success: true };
		},
	);

	const deleteDoneTodos = createEndpoint(
		"/todos/done",
		{
			method: "DELETE",
		},
		async (): Promise<{ deleted: number }> => {
			const deleted = await store.deleteDoneTodos();
			return { deleted };
		},
	);

	const updateTodo = createEndpoint(
		"/todo",
		{
			method: "PUT",
			body: z.object({
				id: z.string(),
				title: z.string().min(2).max(100).optional(),
				description: z.string().min(5).max(500).optional(),
				done: z.boolean().optional(),
			}),
		},
		async (ctx): Promise<Todo> => {
			const updatedTodo = await store.updateTodo(ctx.body.id, {
				title: ctx.body.title,
				description: ctx.body.description,
				done: ctx.body.done,
			});

			if (!updatedTodo) {
				throw new Error("Todo not found");
			}

			return updatedTodo;
		},
	);

	return createRouter(
		{
			createTodo,
			getTodos,
			getTodo,
			updateTodo,
			deleteTodo,
			deleteDoneTodos,
		},
		{ basePath: "/api" },
	);
};
