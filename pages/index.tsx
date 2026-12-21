import Link from "next/link";
export default function HomePage() {
  return (
    <main className="container">
      <h1>TaskNest</h1>
      <p>A simple task manager for learning full-stack development.</p>
      <p>
        <Link href="/register">Create account</Link> · <Link href="/login">Log in</Link> ·{" "}
        <Link href="/dashboard">Go to dashboard</Link>
      </p>
    </main>
  );
}
