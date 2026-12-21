import React, { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../styles/Login.module.css";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  async function handleSubmitEvent(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("./api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // tells the browser to send and accept authentication data
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Error Failed");
        return;
      }
      router.push("/dashboard");
    } catch {
      setError("Could not reach server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <form className={styles.card} onSubmit={handleSubmitEvent}>
        <h1>Login to TaskNest</h1>
        <label htmlFor="email">Email</label>
        <input id="email" type="text" value={email} onChange={(e) => setEmail(e.target.value)} />

        {/* htmlfor : clicking on password auto focuses on password */}
        <label htmlFor="password">password</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />

        <button type="submit" disabled={loading}>
          {!loading ? "Log in" : "Logging in..."}
        </button>
      </form>
      {error && <p className={styles.error}>{error}</p>}
      <p>New to TaskNest? <Link href="/register">Create an account</Link></p>
    </main>
  );
}
