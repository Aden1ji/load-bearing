import { AuthStatus } from "@/components/AuthStatus";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl p-8 space-y-4">
      <h1 className="text-2xl font-semibold">Supabase Build Day</h1>
      <AuthStatus />
    </main>
  );
}
