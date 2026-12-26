"use client";

import { MailBadge } from "@/features/messages/Unread";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/ui/Icon";
import { navigationItems, isNavigationItemActive } from "./navigation.config";

export default function MainNavigation() {
  const pathname = usePathname();
  return (
    <>
    <nav className="nv-nav" aria-label="Navegación principal">
      {navigationItems.map(({ label, href, icon }) => (
        <Link key={href} href={href}
          aria-current={isNavigationItemActive(pathname, href) ? "page" : undefined}>
          {icon === "mail" ? <span className="nv-mail-icon"><Icon name={icon} /><MailBadge /></span>
            : <Icon name={icon} />}{label}
        </Link>
      ))}
    </nav>
    <Link href="/seleccion" prefetch={false} aria-label="Mi selección" title="Mi selección"
      aria-current={pathname === "/seleccion" ? "page" : undefined} className="nv-shelf-link">
      <Icon name="bookmark" /><span>Mi selección</span>
    </Link>
    </>
  );
}
