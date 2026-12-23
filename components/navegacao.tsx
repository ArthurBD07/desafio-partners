"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Perfil } from "@/models/tipos";
import { Icone } from "./icones";
export function Navegacao({ papel }: { papel: Perfil["papel"] }) {
  const caminho = usePathname();
  const links: {
    href: string;
    nome: string;
    icone: "pautas" | "mais" | "painel";
  }[] = [
    {
      href: "/sistema",
      nome: papel === "editor" ? "Fila de pautas" : "Minhas pautas",
      icone: "pautas",
    },
    ...(["secretaria", "editor"].includes(papel)
      ? [{ href: "/sistema/nova", nome: "Nova pauta", icone: "mais" as const }]
      : []),
    ...(papel === "gestor"
      ? [
          {
            href: "/sistema/painel",
            nome: "Painel mensal",
            icone: "painel" as const,
          },
        ]
      : []),
  ];
  return (
    <nav aria-label="Principal">
      {links.map((link) => {
        const atual =
          link.href === "/sistema"
            ? caminho === link.href || caminho.startsWith("/sistema/pautas/")
            : caminho === link.href;
        return (
          <Link
            href={link.href}
            key={link.href}
            aria-current={atual ? "page" : undefined}
          >
            <Icone nome={link.icone} />
            {link.nome}
          </Link>
        );
      })}
    </nav>
  );
}
