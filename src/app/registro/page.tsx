
"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const professionalCategories = [
  {
    id: "actor",
    label: "Actor / Actriz de doblaje",
    description: "Interpretación y doblaje.",
  },
  {
    id: "locutor",
    label: "Locutor",
    description: "Publicidad, narración y comunicación.",
  },
  {
    id: "director",
    label: "Director",
    description: "Dirección de doblaje y proyectos.",
  },
  {
    id: "organization",
    label: "Estudio / Organización",
    description: "Estudios, productoras y empresas.",
  },
];

export default function RegistroPage() {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [userType, setUserType] = useState<"professional" | "fan">(
    "professional"
  );

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );

  const [loading, setLoading] = useState(false);

  function toggleCategory(category: string) {
    setSelectedCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category]
    );
  }

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");

    if (userType === "professional" && selectedCategories.length === 0) {
      setMessageType("error");
      setMessage("Selecciona al menos una categoría profesional.");
      return;
    }

    setLoading(true);

    console.log("NEXTVOICE: Registro iniciado");

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            username: username.trim(),
            user_type: userType,
            categories:
              userType === "professional" ? selectedCategories : [],
          },
        },
      });

      console.log("NEXTVOICE: Respuesta de Supabase", {
        userCreated: !!data.user,
        sessionCreated: !!data.session,
        error: error?.message,
      });

      if (error) {
        throw error;
      }

      if (!data.user) {
        throw new Error(
          "Supabase no ha devuelto información del usuario."
        );
      }

      setMessageType("success");

      if (data.session) {
        setMessage(
          "¡Tu cuenta se ha creado correctamente! Ya puedes continuar."
        );
      } else {
        setMessage(
          "¡Registro recibido! Revisa tu correo electrónico para confirmar tu cuenta."
        );
      }

      setPassword("");
    } catch (error) {
      console.error("NEXTVOICE: Error de registro", error);

      setMessageType("error");

      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudo completar el registro."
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
          Crea tu cuenta
        </h1>

        <p className="mt-2 text-sm text-[var(--muted)]">
          Únete a la comunidad NextVoice.
        </p>

        <form onSubmit={handleRegister} className="mt-8 space-y-5">

          {/* NOMBRE */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Nombre completo
            </label>

            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-transparent px-4 py-3"
              placeholder="Tu nombre"
              autoComplete="name"
            />
          </div>

          {/* USUARIO */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Nombre de usuario
            </label>

            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-transparent px-4 py-3"
              placeholder="tu_usuario"
              autoComplete="username"
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Correo electrónico
            </label>

            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-transparent px-4 py-3"
              placeholder="correo@ejemplo.com"
              autoComplete="email"
            />
          </div>

          {/* CONTRASEÑA */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Contraseña
            </label>

            <input
              required
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-transparent px-4 py-3"
              placeholder="Mínimo 8 caracteres"
              autoComplete="new-password"
            />
          </div>

          {/* TIPO DE CUENTA */}
          <div>
            <label className="mb-3 block text-sm font-medium">
              ¿Cómo quieres formar parte de NextVoice?
            </label>

            <div className="grid grid-cols-2 gap-3">

              <button
                type="button"
                onClick={() => setUserType("professional")}
                aria-pressed={userType === "professional"}
                className={`rounded-lg border p-4 text-sm font-semibold transition ${
                  userType === "professional"
                    ? "border-[var(--secondary)] bg-[var(--secondary)]/10"
                    : "border-[var(--border)]"
                }`}
              >
                Profesional
              </button>

              <button
                type="button"
                onClick={() => {
                  setUserType("fan");
                  setSelectedCategories([]);
                }}
                aria-pressed={userType === "fan"}
                className={`rounded-lg border p-4 text-sm font-semibold transition ${
                  userType === "fan"
                    ? "border-[var(--secondary)] bg-[var(--secondary)]/10"
                    : "border-[var(--border)]"
                }`}
              >
                Aficionado / Fan
              </button>

            </div>
          </div>

          {/* CATEGORÍAS PROFESIONALES */}
          {userType === "professional" && (
            <div className="space-y-3">

              <div>
                <label className="block text-sm font-medium">
                  ¿Cuál es tu perfil profesional?
                </label>

                <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                  Puedes seleccionar varias categorías y modificarlas
                  posteriormente desde tu perfil.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">

                {professionalCategories.map((category) => {
                  const selected = selectedCategories.includes(category.id);

                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => toggleCategory(category.id)}
                      aria-pressed={selected}
                      className={`rounded-lg border p-4 text-left transition ${
                        selected
                          ? "border-[var(--secondary)] bg-[var(--secondary)]/10"
                          : "border-[var(--border)] hover:border-[var(--secondary)]"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">
                          {category.label}
                        </span>

                        <span className="text-[var(--secondary)]">
                          {selected ? "✓" : "○"}
                        </span>
                      </span>

                      <span className="mt-2 block text-xs text-[var(--muted)]">
                        {category.description}
                      </span>
                    </button>
                  );
                })}

              </div>

              <p className="text-xs text-[var(--muted)]">
                {selectedCategories.length} categorías seleccionadas.
              </p>

            </div>
          )}

          {/* INFORMACIÓN PARA AFICIONADOS */}
          {userType === "fan" && (
            <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
              <p className="text-sm font-medium">
                ¡Bienvenido a NextVoice!
              </p>

              <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                Podrás descubrir profesionales, seguir proyectos y
                formar parte de la comunidad. Si más adelante quieres
                desarrollar tu perfil profesional, podrás hacerlo
                desde tu cuenta.
              </p>
            </div>
          )}

          {/* CREAR CUENTA */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[var(--primary)] px-5 py-4 font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Creando cuenta..." : "Crear mi cuenta"}
          </button>

          {/* MENSAJES */}
          {message && (
            <p
              role="status"
              aria-live="polite"
              className={`rounded-lg p-4 text-sm ${
                messageType === "error"
                  ? "bg-red-100 text-red-800"
                  : "bg-green-100 text-green-800"
              }`}
            >
              {message}
            </p>
          )}

        </form>

        {/* ACCESO */}
        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          ¿Ya tienes cuenta?{" "}

          <Link
            href="/login"
            className="font-semibold text-[var(--secondary)]"
          >
            Inicia sesión
          </Link>
        </p>

      </div>
    </main>
  );
}
