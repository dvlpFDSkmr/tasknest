import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import type { Task } from "@/types/types";
import StatusBadge from "@/components/StatusBadge";
import styles from "@/styles/TaskDetail.module.css";

export default function Taskdeatil() {
  const router = useRouter();
  const { id } = router.query;
  const [task, setTask] = useState<Task | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!router.isReady) return;

    async function loadtask() {
      const response = await fetch(`/api/tasks/${id}`, { credentials: "include" });
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not load task");
        return;
      }
      setTask(data.task);
    }

    loadtask();
  }, [router, router.isReady, id]);

  async function toggleStatus() {
    if (!task) return;
    const nextStatus = task.status === "PENDING" ? "COMPLETED" : "PENDING";

    const response = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status: nextStatus }),
    });

    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Could not change status");
      return;
    }
    setError("");
    setTask(data.task);
  }

  async function handleDelete() {
    if (!task || !window.confirm(`Delete "${task.title}"?`)) return;

    const response = await fetch(`/api/tasks/${task.id}`, {
      method: "DELETE",
      credentials: "include",
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error ?? "Could not delete task");
      return;
    }
    router.push("/dashboard");
  }

  if (!router.isReady) {
    return (
      <main className="container">
        <p>Loading…</p>
      </main>
    );
  }

  return (
    <main className="container">
      <Link href="/dashboard">← Back to dashboard</Link>
      {error && <p className="error">{error}</p>}
      {!task && !error && <p>Loading…</p>}
      {task && (
        <>
          <h1>{task.title}</h1>
          <p className={styles.status}>
            Status: <StatusBadge status={task.status} />
          </p>
          <p>{task.description || "No description."}</p>
          <p>
            Task #{task.id} · created {new Date(task.createdAt).toLocaleString()}
          </p>

          <div className={styles.actions}>
            <button className={styles.toggle} onClick={toggleStatus}>
              Mark as {task.status === "PENDING" ? "COMPLETED" : "PENDING"}
            </button>
            <Link className={styles.edit} href={`/tasks/${task.id}/edit`}>
              Edit
            </Link>
            <button className={styles.delete} onClick={handleDelete}>
              Delete
            </button>
          </div>
        </>
      )}
    </main>
  );
}
