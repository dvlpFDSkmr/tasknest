import Link from "next/link";
import React, { useState } from "react";
import styles from "@/styles/TaskForm.module.css";
import type { Task } from "../../types/types";

export default function NewTaskPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [created, setCreated] = useState<Task | null>(null);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setCreated(null);

    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ title, description }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Could not create task");
      return;
    }
    setCreated(data.task);
    setTitle("");
    setDescription("");
  }

  return (
    <main className="container">
      <Link href="/dashboard">← Back to dashboard</Link>
      <h1>New task</h1>

      <form className={styles.form} onSubmit={handleSubmit}>
        <label htmlFor="title">Title</label>
        <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />

        <label htmlFor="description">Description</label>
        <textarea id="description" value={description}
          onChange={(e) => setDescription(e.target.value)} />

        <button type="submit" className="primary">Create task</button>
      </form>

      {error && <p className="error">{error}</p>}
      {created && (
        <p className="success">
          Created “{created.title}”. <Link href={`/tasks/${created.id}`}>View it →</Link>
        </p>
      )}
    </main>
  );
}