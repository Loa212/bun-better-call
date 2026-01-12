import type { User } from "better-auth";
import type { Todo } from "./database";

export async function TodoList({ todos, user }: { todos: Todo[], user: User }) {
	if (!todos.length) {
		return (
			<p className="text-center text-base-content/60">
				No todos yet. Add one above!
			</p>
		);
	}

	return (
		<div className="space-y-4">
			{todos.map((todo) => (
				<div key={todo.id} className="card bg-base-100 border border-base-200 shadow-sm">
					<div className="card-body gap-2 p-4">
						<div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
							<h3 className={`card-title text-lg ${todo.done ? "line-through text-base-content/60" : ""}`}>
								{escapeHtml(todo.title)}
							</h3>
							<div>

							
							<div className="flex items-center gap-4">
								<span className={`text-sm font-semibold ${todo.done ? "text-success" : "text-error"}`}>
									{todo.done ? "Done" : "Pending"}
								</span>
								<div className="tooltip" data-tip={todo.done ? "Mark as todo" : "Mark as done"}>
									<label className="toggle text-base-content">
										<input
											type="checkbox"
											className="todo-toggle-input"
											data-todo-id={todo.id}
											defaultChecked={todo.done}
											aria-label="Toggle todo status"
										/>
										<svg
											aria-label="disabled"
											xmlns="http://www.w3.org/2000/svg"
											viewBox="0 0 24 24"
											fill="none"
											stroke="currentColor"
											strokeWidth="4"
											strokeLinecap="round"
											strokeLinejoin="round"
										>
											<path d="M18 6 6 18" />
											<path d="m6 6 12 12" />
										</svg>
										<svg aria-label="enabled" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
											<g
												strokeLinejoin="round"
												strokeLinecap="round"
												strokeWidth="4"
												fill="none"
												stroke="currentColor"
											>
												<path d="M20 6 9 17l-5-5"></path>
											</g>
										</svg>
									</label>
								</div>
							</div>
							<span className="badge badge-primary">
								{user.name || user.email || user.id}
							</span>
							</div>
						</div>
						{todo.description && (
							<p className={`text-sm text-base-content/70 ${todo.done ? "line-through" : ""}`}>
								{escapeHtml(todo.description)}
							</p>
						)}
					</div>
				</div>
			))}
		</div>
	);
}

function escapeHtml(value: string) {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}