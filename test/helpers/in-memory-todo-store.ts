import { type Todo } from "../../src/lib/database";
import { type TodoStore } from "../../src/lib/todo-router";

type StoredTodo = Todo & { createdAt: number };

export class InMemoryTodoStore implements TodoStore {
	private todos: StoredTodo[] = [];

	private cloneTodo(todo: StoredTodo): Todo {
		return {
			id: todo.id,
			title: todo.title,
			description: todo.description,
			done: todo.done,
		};
	}

	async createTodo(
		title: string,
		description?: string,
		done: boolean = false,
	): Promise<Todo> {
		const todo: StoredTodo = {
			id: crypto.randomUUID(),
			title,
			description,
			done,
			createdAt: Date.now(),
		};
		this.todos.push(todo);
		return this.cloneTodo(todo);
	}

	async getTodos(filter?: string): Promise<Todo[]> {
		let todos = this.todos;
		if (filter) {
			const normalizedFilter = filter.toLowerCase();
			todos = todos.filter((todo) =>
				todo.title.toLowerCase().includes(normalizedFilter),
			);
		}
		const sortedTodos = [...todos].sort((a, b) => {
			const doneA = a.done ? 1 : 0;
			const doneB = b.done ? 1 : 0;
			if (doneA !== doneB) {
				return doneA - doneB;
			}
			return a.createdAt - b.createdAt;
		});
		return sortedTodos.map((todo) => this.cloneTodo(todo));
	}

	async getTodoById(id: string): Promise<Todo | undefined> {
		const todo = this.todos.find((item) => item.id === id);
		return todo ? this.cloneTodo(todo) : undefined;
	}

	async updateTodo(
		id: string,
		updates: {
			title?: string;
			description?: string;
			done?: boolean;
		},
	): Promise<Todo | undefined> {
		const index = this.todos.findIndex((todo) => todo.id === id);
		if (index === -1) {
			return undefined;
		}

		const existing = this.todos[index];
		if (!existing) {
			return undefined;
		}
		const updated: StoredTodo = {
			...existing,
			title: updates.title ?? existing.title,
			description: updates.description ?? existing.description,
			done: updates.done ?? existing.done,
		};

		this.todos[index] = updated;
		return this.cloneTodo(updated);
	}

	async deleteTodo(id: string): Promise<boolean> {
		const index = this.todos.findIndex((todo) => todo.id === id);
		if (index === -1) {
			return false;
		}
		this.todos.splice(index, 1);
		return true;
	}

	async deleteDoneTodos(): Promise<number> {
		const initialCount = this.todos.length;
		this.todos = this.todos.filter((todo) => !todo.done);
		return initialCount - this.todos.length;
	}
}
