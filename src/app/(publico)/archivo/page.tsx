import Link from "next/link";
import PlatformShell from "@/components/layout/PlatformShell";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";

export default function ArchivoPage() {
  return (
    <PlatformShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <PageHeader
          eyebrow="La memoria del doblaje"
          title="Archivo"
          description="Un espacio público para consultar la historia del doblaje sin necesidad de registrarse."
        />
        <EmptyState
          icon="⌕"
          title="Catálogo en preparación"
          description="Aquí podrás buscar profesionales, obras y personajes. Todavía no hay fichas disponibles."
        />
        <Link className="inline-flex min-h-11 items-center underline" href="/">
          Volver a la portada
        </Link>
      </div>
    </PlatformShell>
  );
}
