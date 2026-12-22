import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import TaskList from "@/components/TaskList";
import styles from "@/styles/Dashboard.module.css";
import type { Currentuser, Task } from "../types/types";

type Filter = "ALL" | "PENDING" | "COMPLETED";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<Currentuser | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");

  useEffect(() => {
    async function load() {
      const meResponse = await fetch("/api/auth/me", { credentials: "include" });
      if (meResponse.status === 401) {
        router.replace("/login");
        return;
      }
      const meData = await meResponse.json();
      setUser(meData.user);

      const taskResponse = await fetch("/api/tasks", { credentials: "include" });
      const taskData = await taskResponse.json();
      if (!taskResponse.ok) {
        setError(taskData.error ?? "Could not load tasks");
        return;
      }
      setTasks(taskData.tasks);
    }
    load();
  }, [router]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    router.push("/login");
  }

  if (!user) {
    return (
      <main className="container">
        <p>Loading…</p>
      </main>
    );
  }

  const pendingCount = tasks.filter((t) => t.status === "PENDING").length;
  const visibleTasks = tasks.filter((t) => filter === "ALL" || t.status === filter);

  return (
    <main className="container">
      <nav className={styles.nav}>
        <strong className={styles.brand}>TaskNest</strong>

        <Link href="/dashboard">Dashboard</Link>
        <Link href="/tasks/new">+ New Task</Link>

        {user.role === "ADMIN" && <Link href="/members">Members</Link>}

        <span className={styles.spacer} />

        <span className={styles.email}>
          {user.email}
          <small> ({user.role})</small>
        </span>

        <button onClick={handleLogout}>Log out</button>
      </nav>

      <h1>Dashboard</h1>
      <p>Welcome, {user.name || user.email}!</p>
      <h3>{user.email}</h3>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <p className={styles.number}>{tasks.length}</p>
          <p className={styles.label}>Total tasks</p>
        </div>
        <div className={`${styles.stat} ${styles.pending}`}>
          <p className={styles.number}>{pendingCount}</p>
          <p className={styles.label}>Pending</p>
        </div>
      </div>
      {error && <p className="error">{error}</p>}

      <p className={styles.filters}>
        <button onClick={() => setFilter("ALL")} disabled={filter === "ALL"}>
          All
        </button>
        <button onClick={() => setFilter("PENDING")} disabled={filter === "PENDING"}>
          Pending
        </button>
        <button onClick={() => setFilter("COMPLETED")} disabled={filter === "COMPLETED"}>
          Completed
        </button>
      </p>

      <TaskList tasks={visibleTasks} />
    </main>
  );
}
