import styles from "@/styles/StatusBadge.module.css";

type StatusBadgeProps = { status: "PENDING" | "COMPLETED" };

export default function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={styles[status]}>{status}</span>;
}
