import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import styles from "@/styles/Members.module.css";
import type { Member } from "../types/types";

export default function MembersPage() {
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMembers() {
      const response = await fetch("/api/members", { credentials: "include" });
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not load members");
        return;
      }
      setMembers(data.members);
      setLoaded(true);
    }
    loadMembers();
  }, [router]);

  async function handleRemove(member: Member) {
    if (!window.confirm(`Remove ${member.email} and all their tasks?`)) return;
    setError("");

    const response = await fetch(`/api/members/${member.id}`, {
      method: "DELETE",
      credentials: "include",
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Could not remove member");
      return;
    }
    setMembers(members.filter((m) => m.id !== member.id));
  }

  return (
    <main className="container">
      <Link href="/dashboard">← Back to dashboard</Link>
      <h1>Members</h1>
      {error && <p className="error">{error}</p>}
      {!loaded && !error && <p>Loading…</p>}
      {loaded && <p>{members.length} members</p>}

      <ul className={styles.members}>
        {members.map((member) => (
          <li key={member.id}>
            <strong>{member.name || "No name"}</strong>
            <span>{member.email}</span>
            <button className="danger" onClick={() => handleRemove(member)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
