import Link from "next/link";
import type { FiltrosPautas } from "@/models/pesquisa";
import { Icone } from "./icones";
export function PesquisaPautas({ filtros }: { filtros: FiltrosPautas }) {
  const filtrando = Boolean(filtros.q || filtros.status);
  return (
    <form
      key={`${filtros.q}|${filtros.status}`}
      action="/sistema"
      method="get"
      className="barra-pesquisa"
      role="search"
    >
      <div className="campo-pesquisa">
        <label htmlFor="pesquisa-pautas" className="sr-only">
          Pesquisar pautas
        </label>
        <Icone nome="busca" />
        <input
          id="pesquisa-pautas"
          type="search"
          name="q"
          defaultValue={filtros.q}
          maxLength={200}
          placeholder="Título, descrição ou secretaria"
        />
      </div>
      <label className="filtro-status">
        <span className="sr-only">Situação da pauta</span>
        <select name="status" defaultValue={filtros.status}>
          <option value="">Todas as situações</option>
          <option value="enviada">Enviada</option>
          <option value="devolvida">Devolvida</option>
          <option value="em_producao">Em produção</option>
          <option value="publicada">Publicada</option>
          <option value="arquivada">Arquivada</option>
        </select>
      </label>
      <button type="submit" className="botao-pesquisar">
        Pesquisar
      </button>
      {filtrando && (
        <Link href="/sistema" className="limpar-pesquisa">
          Limpar
        </Link>
      )}
    </form>
  );
}
