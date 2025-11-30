import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { todoDb } from "./database";
import { env } from "./env";

const pool = new Pool({
	connectionString: env.DATABASE_URL,
});

export const auth = betterAuth({
	database: pool,
	socialProviders: {
		github: {
			clientId: env.GITHUB_CLIENT_ID,
			clientSecret: env.GITHUB_CLIENT_SECRET,
		},
	},
	databaseHooks: {
		account: {
			create: {
				async after(account) {
					// add a dummy todo for new users
					await todoDb.createTodo(
						"Welcome!",
						account.userId,
						"This is your first todo. Feel free to edit or delete it.",
						true,
					);
				},
			},
		},
	},
});
