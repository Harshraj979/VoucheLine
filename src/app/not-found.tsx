import Link from "next/link";
import { Shield } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8fafc] px-4 text-center">
      <div
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl"
        style={{ background: "#0f172a" }}
      >
        <Shield className="h-6 w-6 text-white" strokeWidth={2} />
      </div>
      <h1 className="text-[22px] font-semibold text-[#0f172a]">
        Page not found
      </h1>
      <p className="mt-2 text-[14px] text-[#94a3b8]">
        The organization or page you&apos;re looking for doesn&apos;t exist.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0d9488] px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#0f766e]"
      >
        Back to registry
      </Link>
    </div>
  );
}
