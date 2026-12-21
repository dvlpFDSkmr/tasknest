import Link from "next/link";

export default function DashboardPage() {
  return (
    <main className="container">
      <nav className="nav">
        <strong>TaskNest</strong>
        <Link href="./dashboard">Dashboard</Link>
        <Link href="./task/new">New Task</Link>
      </nav>

      <h1>Dashboard</h1>
      <p>Welcome!</p>
    </main>
  );
}
