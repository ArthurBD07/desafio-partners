import type { SVGProps } from "react";
const caminhos = {
  pautas: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V2h6v2M9 9h6M9 13h6M9 17h4" />
    </>
  ),
  painel: (
    <>
      <path d="M4 4v16h17M8 16v-5M13 16V7M18 16v-8" />
    </>
  ),
  mais: <path d="M12 5v14M5 12h14" />,
  busca: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  seta: <path d="M5 12h14m-6-6 6 6-6 6" />,
  voltar: <path d="M19 12H5m6-6-6 6 6 6" />,
  usuario: (
    <>
      <circle cx="12" cy="8" r="3" />
      <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
    </>
  ),
  relogio: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  cadeado: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </>
  ),
};
export function Icone({
  nome,
  ...props
}: SVGProps<SVGSVGElement> & { nome: keyof typeof caminhos }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {caminhos[nome]}
    </svg>
  );
}
export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="marca">
      <span className="selo" aria-hidden="true">
        LS<span>≈</span>
      </span>
      <span className="marca-nome">
        Lagoa Serena
        <small>{compacta ? "CENTRAL DE PAUTAS" : "PREFEITURA MUNICIPAL"}</small>
      </span>
    </span>
  );
}
