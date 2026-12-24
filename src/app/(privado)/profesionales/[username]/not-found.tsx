import Link from "next/link";

export default function ProfileNotFound() {
  return (
    <section className="nv-sheet">
      <h1>Perfil no disponible</h1>
      <p>Este enlace no está disponible en el directorio.</p>
      <Link className="nv-more" href="/comunidad/usuarios">Volver a Usuarios</Link>
    </section>
  );
}
