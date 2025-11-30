import { createAuthClient } from "better-auth/client";
import { createClient } from "better-call/client";
import type { router } from "./server";

const client = createClient<typeof router>({
	baseURL: `${window.location.origin}/api`,
});

const authClient = createAuthClient({
	baseURL: `${window.location.origin}/api/auth`,
});

const todosContainer = document.getElementById("todos");
const form = document.getElementById("todo-form") as HTMLFormElement | null;
const authButton = document.getElementById("auth-button") as HTMLButtonElement;

todosContainer?.addEventListener("change", handleToggleChange);

async function handleToggleChange(event: Event) {
	const target = event.target;
	if (!(target instanceof HTMLInputElement)) return;
	if (!target.classList.contains("todo-toggle-input")) return;

	const todoId = target.dataset.todoId;
	if (!todoId) return;

	const isDone = target.checked;
	try {
		await client("@put/todo", {
			body: { id: todoId, done: isDone },
			throw: true,
		});
		await loadTodos();
	} catch (error) {
		console.error("Failed to update todo", error);
		target.checked = !isDone;
		alert("Unable to update todo. Please try again.");
	}
}

async function loadTodos() {
	try {
		const response = await fetch(`${window.location.origin}/api/todos`);

		if (!response.ok) {
			throw new Error(`Failed to load todos: ${response.statusText}`);
		}

		const html = await response.text();
		if (todosContainer) {
			todosContainer.innerHTML = html;
		}
	} catch (error) {
		console.error("Failed to load todos", error);
		if (todosContainer) {
			todosContainer.textContent =
				"Failed to load todos. Please refresh the page.";
		}
	}
}

await loadTodos();

form?.addEventListener("submit", async (event) => {
	event.preventDefault();

	const currentForm = event.currentTarget as HTMLFormElement;
	const formData = new FormData(currentForm);
	const title = String(formData.get("title") ?? "").trim();
	const descriptionRaw = formData.get("description");
	const description =
		typeof descriptionRaw === "string" && descriptionRaw.trim().length > 0
			? descriptionRaw.trim()
			: undefined;
	const done = formData.get("done") === "on";

	if (!title) {
		alert("Title is required.");
		return;
	}

	try {
		const response = await fetch(currentForm.action, {
			method: currentForm.method,
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				title,
				description,
				done,
			}),
		});

		if (!response.ok) {
			throw new Error(`Failed to create todo: ${response.statusText}`);
		}

		currentForm.reset();
		window.location.href = "/";
	} catch (error) {
		console.error("Failed to create todo", error);
		alert("Unable to create todo. Please try again.");
	}
});

async function updateAuthButton() {
	try {
		const session = await authClient.getSession();
		if (session.data?.user) {
			authButton.textContent = `Logged in as ${session.data.user.name || session.data.user.email}`;
			authButton.classList.remove("btn-primary");
			authButton.classList.add("btn-secondary");
		} else {
			authButton.textContent = "Login with GitHub";
			authButton.classList.remove("btn-secondary");
			authButton.classList.add("btn-primary");
		}
	} catch (error) {
		console.error("Failed to get session", error);
		authButton.textContent = "Login with GitHub";
		authButton.classList.add("btn-primary");
	}
}

authButton?.addEventListener("click", async () => {
	try {
		const session = await authClient.getSession();
		if (session.data?.user) {
			// Sign out
			await authClient.signOut();
			await updateAuthButton();
		} else {
			// Sign in with GitHub
			await authClient.signIn.social({ provider: "github" });
		}
	} catch (error) {
		console.error("Auth action failed", error);
		alert("Authentication failed. Please try again.");
	}
});
await updateAuthButton();
