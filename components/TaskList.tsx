import type { Task } from "../types/types";

type TaskListProps = {
  tasks: Task[];
};

export function TaskList({ tasks }: TaskListProps) {
  return tasks.length === 0 ? (
    <p>No tasks Yet.</p>
  ) : (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>
          <strong>{task.title}</strong> - {task.status}
          {task.description && <p>{task.description}</p>}
        </li>
      ))}
    </ul>
  );
}
