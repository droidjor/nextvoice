import Link from "next/link";
import Icon from "@/components/ui/Icon";

const activities = [
  ["calendar", "Eventos", "Convocatorias para fandubs y sesiones de grabación."],
  ["cup", "Retos", "Pruebas de interpretación y concursos de NextVoice."],
  ["sound", "Actividades", "Proyectos y desafíos propuestos por la comunidad."],
  ["pin", "Encuentros", "Quedadas en salones del manga y festivales."],
] as const;

export default function ComunidadPage() {
  return (
    <div className="nv-board">
      <h1 className="sr-only">Tablón de la comunidad</h1>
      <section className="nv-cover nv-challenge">
        <div className="nv-copy">
          <span className="nv-eyebrow"><Icon name="cup" /> Próximo reto</span>
          <h2>Fandub de villano</h2>
          <p>Un villano, una frase y 30 segundos para darle tu voz.</p>
          <details>
            <summary className="nv-action"><Icon name="mic" /> Ver el guion</summary>
            <blockquote>«Adelante, abre la puerta. Llevo cien años esperando que alguien cometa ese error».</blockquote>
            <p>Prueba a decirlo primero con calma y luego con rabia. La participación aún no está abierta.</p>
          </details>
        </div>
      </section>
      <div className="nv-section-title">
        <h2>En el tablón</h2>
        <span>En preparación</span>
      </div>
      <div className="nv-activities">
        {activities.map(([icon, title, description]) => (
          <article key={title}>
            <Icon name={icon} />
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
      <Link href="/comunidad/usuarios" className="nv-more">Descubrir profesionales <Icon name="arrow" /></Link>
    </div>
  );
}
