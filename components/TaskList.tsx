import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import styles from "@/styles/TaskList.module.css";
import type { Task } from "../types/types";

type TaskListProps = { tasks: Task[] };

export default function TaskList({ tasks }: TaskListProps) {
  if (tasks.length === 0) {
    return <p>No tasks yet.</p>;
  }

  return (
    <ul className={styles.list}>
      {tasks.map((task) => (
        <li key={task.id}>
          <strong><Link href={`/tasks/${task.id}`}>{task.title}</Link></strong>
          <StatusBadge status={task.status} />
          {task.description && <p>{task.description}</p>}
        </li>
      ))}
    </ul>
  );
}