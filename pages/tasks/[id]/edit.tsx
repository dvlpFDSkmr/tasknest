import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";

type Status = "PENDING" | "COMPLETED";

export default function EditTaskPage() {
  const router = useRouter();
  const { id } = router.query;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<Status>("PENDING");
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  // 1. Load the task once the id is available, and copy it into the form state
  useEffect(() => {
    if (!router.isReady) return;
    async function loadTask() {
      const response = await fetch(`/api/tasks/${id}`, { credentials: "include" });
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not load task"); // e.g. "Task not found"
        return;
      }
      setTitle(data.task.title);
      setDescription(data.task.description);
      setStatus(data.task.status);
      setLoaded(true);
    }
    loadTask();
  }, [router, router.isReady, id]);

  // 2. Save all three fields with PUT, then go back to the task page
  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const response = await fetch(`/api/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ title, description, status }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Could not save task");
      return;
    }
    router.push(`/tasks/${id}`);
  }

  return (
    <main className="container">
      <Link href={`/tasks/${id}`}>← Back to task</Link>
      <h1>Edit task</h1>
      {error && <p className="error">{error}</p>}
      {!loaded && !error && <p>Loading…</p>}

      {loaded && (
        <form className="form" onSubmit={handleSubmit}>
          <label htmlFor="title">Title</label>
          <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />

          <label htmlFor="description">Description</label>
          <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />

          <label htmlFor="status">Status</label>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value as Status)}>
            <option value="PENDING">PENDING</option>
            <option value="COMPLETED">COMPLETED</option>
          </select>

          <button type="submit">Save changes</button>
        </form>
      )}
    </main>
  );
}
