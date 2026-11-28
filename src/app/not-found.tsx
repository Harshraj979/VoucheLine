import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-page)] px-4">
      <div className="text-center">
        <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">404</p>
        <h1 className="font-display mt-2 text-[28px] font-bold">Page not found</h1>
        <Link href="/" className="mt-4 inline-block text-[14px] text-[var(--accent)] hover:underline">
          Back to registry
        </Link>
      </div>
    </div>
  );
}
