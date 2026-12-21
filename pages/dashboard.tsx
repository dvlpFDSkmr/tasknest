import Link from "next/link";
import type { Currentuser } from "@/types/types";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<Currentuser | null>(null);

  useEffect(() => {
    async function loadUser() {
      const response = await fetch("/api/auth/me", { credentials: "include" });
      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      const data = await response.json();
      setUser(data);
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
    </main>
  );
}
