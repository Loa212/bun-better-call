import { SQL } from "bun";
import { env } from "./env";

export type Todo = {
	id: string;
	title: string;
	description?: string;
	done?: boolean;
	user_id: string;
};

type TodoRow = {
	id: string;
	title: string;
	description: string | null;
	done: boolean;
	user_id: string;
};

class TodoDatabase {
	private readonly sql: SQL;
	private readonly ready: Promise<void>;

	constructor(connectionString: string = env.DATABASE_URL) {
		this.sql = new SQL(connectionString);
		this.ready = this.initialize();
	}

	private async initialize() {
		await this.sql`
			CREATE TABLE IF NOT EXISTS todos (
				id UUID PRIMARY KEY,
				title TEXT NOT NULL,
				description TEXT,
				done BOOLEAN DEFAULT FALSE,
				user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
				created_at TIMESTAMPTZ DEFAULT NOW(),
				updated_at TIMESTAMPTZ DEFAULT NOW()
			)
		`;

		// Ensure user_id column exists (for backward compatibility)
		await this.sql`
			DO $$ BEGIN
				IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'todos' AND column_name = 'user_id') THEN
					ALTER TABLE todos ADD COLUMN user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE;
					CREATE INDEX todos_user_id_idx ON todos (user_id);
				END IF;
			END $$;
		`;

		await this.seedInitialData();
	}

	private async seedInitialData() {
		// Skip seeding for now since user_id is required
		return;
	}

	private async ensureReady() {
		await this.ready;
	}

	private mapRow(row: TodoRow): Todo {
		return {
			id: row.id,
			title: row.title,
			description: row.description ?? undefined,
			done: row.done,
			user_id: row.user_id,
		};
	}

	async createTodo(
		title: string,
		user_id: string,
		description?: string,
		done: boolean = false,
	): Promise<Todo> {
		await this.ensureReady();

		const todo = {
			id: crypto.randomUUID(),
			title,
			description: description ?? null,
			done,
			user_id,
		};

		const [inserted] = await this.sql`
			INSERT INTO todos ${this.sql(todo)}
			RETURNING id, title, description, done, user_id
		`;

		return this.mapRow(inserted as TodoRow);
	}

	async getTodos(user_id: string, filter?: string): Promise<Todo[]> {
		await this.ensureReady();

		const rows = (await (filter
			? this.sql`
					SELECT id, title, description, done, user_id
					FROM todos
					WHERE user_id = ${user_id} AND title ILIKE ${`%${filter}%`}
					ORDER BY done ASC, created_at ASC
			  `
			: this.sql`
					SELECT id, title, description, done, user_id
					FROM todos
					WHERE user_id = ${user_id}
					ORDER BY done ASC, created_at ASC
			  `)) as TodoRow[];

		return rows.map((row) => this.mapRow(row));
	}

	async getTodoById(id: string): Promise<Todo | undefined> {
		await this.ensureReady();

		const rows = await this.sql`
			SELECT id, title, description, done, user_id
			FROM todos
			WHERE id = ${id}
			LIMIT 1
		`;

		const row = rows[0] as TodoRow | undefined;
		return row ? this.mapRow(row) : undefined;
	}

	async updateTodo(
		id: string,
		updates: {
			title?: string;
			description?: string;
			done?: boolean;
		},
	): Promise<Todo | undefined> {
		await this.ensureReady();

		const existingTodo = await this.getTodoById(id);
		if (!existingTodo) return undefined;

		const updatesFiltered = Object.fromEntries(
			Object.entries(updates).filter(([_, v]) => v !== undefined),
		);
		const updatedTodo = {
			...existingTodo,
			...updatesFiltered,
		};

		const [row] = await this.sql`
			UPDATE todos
			SET title = ${updatedTodo.title},
				description = ${updatedTodo.description ?? null},
				done = ${updatedTodo.done ?? false},
				updated_at = NOW()
			WHERE id = ${id}
			RETURNING id, title, description, done, user_id
		`;

		return row ? this.mapRow(row as TodoRow) : undefined;
	}

	async deleteTodo(id: string): Promise<boolean> {
		await this.ensureReady();

		const rows = await this.sql`
			DELETE FROM todos
			WHERE id = ${id}
			RETURNING id
		`;

		return rows.length > 0;
	}

	async close() {
		await this.ensureReady();
		await this.sql.close();
	}
}

export const todoDb = new TodoDatabase();
export { TodoDatabase };
