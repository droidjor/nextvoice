"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw error;
      }

      router.replace("/comunidad");
      router.refresh();

    } catch (error) {
      console.error("NEXTVOICE: Error de inicio de sesión", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudo iniciar sesión."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-5 py-12">

      <div className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm">

        <Link href="/" className="text-2xl font-bold text-[var(--primary)]">
          NEXT<span className="text-[var(--secondary)]">VOICE</span>
        </Link>

        <h1 className="mt-8 text-3xl font-bold">
          Bienvenido de nuevo
        </h1>

        <p className="mt-2 text-sm text-[var(--muted)]">
          Accede a tu cuenta de NextVoice.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium">
              Correo electrónico
            </label>

            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-transparent px-4 py-3"
              placeholder="correo@ejemplo.com"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Contraseña
            </label>

            <input
              required
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-transparent px-4 py-3"
              placeholder="Tu contraseña"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[var(--primary)] px-5 py-4 font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Accediendo..." : "Iniciar sesión"}
          </button>

          {message && (
            <p
              role="alert"
              className="rounded-lg bg-red-100 p-4 text-sm text-red-800"
            >
              {message}
            </p>
          )}

        </form>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          ¿Todavía no tienes cuenta?{" "}
          <Link
            href="/registro"
            className="font-semibold text-[var(--secondary)]"
          >
            Regístrate
          </Link>
        </p>

      </div>
    </main>
  );
}
