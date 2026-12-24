import Link from "next/link";

export default function Brand({ href = "/" }: { href?: string }) {
  return <Link className="nv-brand" href={href} aria-label="NextVoice · Inicio" />;
}
