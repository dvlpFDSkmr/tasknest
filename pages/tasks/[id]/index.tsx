import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import type { Task } from "@/types/types";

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

  if (!router.isReady) {
    return (
      <main className="container">
        <p>Loading…</p>
      </main>
    );
  }

  return (
    <main className="container">
      <p>
        Task ID from the URL: <strong>{id}</strong>
      </p>
    </main>
  );
}
