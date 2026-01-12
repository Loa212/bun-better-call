import { createEndpoint, createRouter } from "better-call";
import { z } from "zod";
import { renderToString } from "react-dom/server";
import { TodoList } from "./TodoList";
import { type Todo, todoDb } from "./database";
import { auth } from "./auth";
import type { User } from "better-auth";
import { authClient } from "./auth-client";

export const createTodo = createEndpoint(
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
		const session = await auth.api.getSession({ headers: ctx.request?.headers as any });
		if (!session?.user) {
			throw new Error("Unauthorized");
		}
		return await todoDb.createTodo(
			ctx.body.title,
			session.user.id,
			ctx.body.description,
			ctx.body.done,
		);
	},
);

export const getTodos = createEndpoint(
	"/todos",
	{
		method: "GET",
		query: z.object({ filter: z.string().optional() }),
	},
	async (ctx): Promise<string> => {
		const session = await auth.api.getSession({ headers: ctx.request?.headers as any });
		if (!session?.user) {
			throw new Error("Unauthorized");
		}
		const todos = await todoDb.getTodos(session.user.id, ctx.query.filter);
		const {data, error} = await authClient.getSession()


		console.log("USER DATA IN GETTODOS ENDPOINT:", data);

		if (error) {
			throw new Error("Error loading user session.");
		}

		if (!data?.user) {
			throw new Error("Unauthorized");
		}

		const html = renderToString(<TodoList todos={todos} user={data.user} />);
		return html;
	},
);

export const getTodo = createEndpoint(
	"/todo",
	{
		method: "GET",
		query: z.object({
			id: z.string(),
		}),
	},
	async (ctx): Promise<Todo> => {
		const session = await auth.api.getSession({ headers: ctx.request?.headers as any });
		if (!session?.user) {
			throw new Error("Unauthorized");
		}
		const todo = await todoDb.getTodoById(ctx.query.id);
		if (!todo || todo.user_id !== session.user.id) {
			throw new Error("Todo not found");
		}
		return todo;
	},
);

export const deleteTodo = createEndpoint(
	"/todo",
	{
		method: "DELETE",
		query: z.object({
			id: z.string(),
		}),
	},
	async (ctx): Promise<{ success: boolean }> => {
		const session = await auth.api.getSession({ headers: ctx.request?.headers as any });
		if (!session?.user) {
			throw new Error("Unauthorized");
		}
		const existingTodo = await todoDb.getTodoById(ctx.query.id);
		if (!existingTodo || existingTodo.user_id !== session.user.id) {
			throw new Error("Todo not found");
		}
		const deleted = await todoDb.deleteTodo(ctx.query.id);
		if (!deleted) {
			throw new Error("Todo not found");
		}
		return { success: true };
	},
);

export const updateTodo = createEndpoint(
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
		const session = await auth.api.getSession({ headers: ctx.request?.headers as any });
		if (!session?.user) {
			throw new Error("Unauthorized");
		}
		const existingTodo = await todoDb.getTodoById(ctx.body.id);
		if (!existingTodo || existingTodo.user_id !== session.user.id) {
			throw new Error("Todo not found");
		}
		const updatedTodo = await todoDb.updateTodo(ctx.body.id, {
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

export const router = createRouter(
	{
		createTodo,
		getTodos,
		getTodo,
		updateTodo,
		deleteTodo,
	},
	{ basePath: "/api" },
);
