import Link from "next/link";
import type { Currentuser } from "@/types/types";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import type { Task } from "../types/types";
import { TaskList } from "@/components/TaskList";

type Filter = "ALL" | "PENDING" | "COMPLETED";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<Currentuser | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState<string>("");
  const [filter, setFilter] = useState<Filter>("ALL");

  useEffect(() => {
    async function loadUser() {
      const response = await fetch("/api/auth/me", { credentials: "include" });
      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      const data = await response.json();
      setUser(data.user);

      const taskResponse = await fetch("/api/tasks", { credentials: "include" });
      const taskData = await taskResponse.json();

      if (!taskResponse.ok) {
        setError(taskData.error ?? "No tasks found");
        return;
      }
      setTasks(taskData.tasks);
    }

    loadUser();
  }, [router]);

  async function handleLogout() {
    await fetch("api/auth/logout", {
      method: "POST",
      credentials: "include",
    });

    router.push("/login");
  }

  if (!user) {
    return (
      <main className="container">
        <h1>Loading....</h1>
      </main>
    );
  }

  const pendingTasksCount = tasks.filter((task) => task.status === "PENDING").length;
  const visibleTasks = tasks.filter((task) => filter === "ALL" || task.status === filter);

  return (
    <main className="container">
      <nav className="nav">
        <strong>TaskNest</strong>
        <Link href="./dashboard">Dashboard</Link>
        <Link href="./task/new">New Task</Link>
        <span className="spacer"></span>
        <span>
          {user.email} ({user.role})
        </span>
        <button onClick={handleLogout}>Log out</button>
      </nav>

      <h1>Dashboard</h1>
      <p>Welcome! {user.email}</p>
      <p>
        {tasks.length} tasks & pending : {pendingTasksCount}
      </p>
      {error && <p className="error">{error}</p>}
      <p>
        Show:{" "}
        <p>
          Show:{" "}
          <button onClick={() => setFilter("ALL")} disabled={filter === "ALL"}>
            All
          </button>{" "}
          <button onClick={() => setFilter("PENDING")} disabled={filter === "PENDING"}>
            Pending
          </button>{" "}
          <button onClick={() => setFilter("COMPLETED")} disabled={filter === "COMPLETED"}>
            Completed
          </button>
        </p>
        {/* Pending and Completed: same pattern */}
      </p>
      <TaskList tasks={visibleTasks} />
    </main>
  );
}
