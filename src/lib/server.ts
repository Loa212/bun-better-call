import { todoDb } from "./database";
import { createTodoRouter } from "./todo-router";

export const router = createTodoRouter(todoDb);
