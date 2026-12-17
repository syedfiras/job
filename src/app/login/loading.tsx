import { Files } from "lucide-react";

export default function Loading() {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div role="status" className="w-full max-w-sm">
        <Files className="mb-5 text-indigo-600" aria-hidden />
        <span className="sr-only">Loading demo accounts</span>
        <div className="space-y-2 motion-safe:animate-pulse">
          {[1, 2, 3].map((key) => (
            <div key={key} className="h-18 rounded-xl bg-slate-200" />
          ))}
        </div>
      </div>
    </main>
  );
}
