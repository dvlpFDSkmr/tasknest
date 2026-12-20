import { TaskList } from "@/components/TaskList";
import type { Task } from "../types/types";
import { useEffect, useState } from "react";

export default function HomePage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    async function loadtaks() {
      try {
        // getting data from DB via API
        const response = await fetch(`/api/tasks`);
        const data = await response.json();
        if (!response.ok) {
          setLoading(false);
          setError(data.error ?? "Could not load tasks");
          return;
        }

        setTasks(data.tasks);
      } catch {
        setError("Could not reach the server");
      } finally {
        setLoading(false);
      }
    }

    loadtaks();
  }, []);

  return (
    <main className="container">
      <h1>TaskNet</h1>
      <p>A simple task manager for full stack development.</p>
      {loading && <h1>Loading...</h1>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && <TaskList tasks={tasks} />}
    </main>
  );
}
