import { Login } from "@/components/formularios";
import { Marca, Icone } from "@/components/icones";
import { configurado } from "@/models/supabase";

export default function Entrar() {
  const pronto = configurado();
  return (
    <div className="pagina-acesso">
      <main className="entrada" id="conteudo">
        <div className="entrada-formulario">
          <header className="acesso-cabecalho">
            <Marca />
          </header>
          <section className="acesso" aria-labelledby="titulo-acesso">
            <div className="acesso-titulo">
              <span className="acesso-identidade">
                <Icone nome="pautas" /> Central de pautas
              </span>
              <h1 id="titulo-acesso">Entrar na central</h1>
              <p className="ajuda">Acesse seu espaço de trabalho na Secom.</p>
            </div>
            {!pronto && (
              <div className="alerta" role="status">
                <strong>Configuração necessária</strong>
                <p>
                  O Supabase ainda não foi conectado. Siga a configuração
                  descrita no README.
                </p>
              </div>
            )}
            <Login
              habilitado={pronto}
              demos={process.env.DEMO_HABILITADO === "true"}
            />
            <p className="acesso-reserva">
              <Icone nome="cadeado" /> Cada secretaria acessa apenas as próprias
              pautas.
            </p>
          </section>
          <footer className="acesso-rodape">
            Projeto de avaliação · Prefeitura e dados fictícios
          </footer>
        </div>
        <aside
          className="apresentacao"
          aria-label="Lagoa Serena, cidade fictícia"
        >
          <div className="apresentacao-topo">
            <span>SECOM</span>
            <span>Comunicação pública</span>
          </div>
          <div className="apresentacao-cidade">
            <p>Uma central. Todas as secretarias.</p>
            <h2>
              Lagoa
              <br />
              Serena<span>.</span>
            </h2>
          </div>
          <div className="mapa-cidade" aria-hidden="true">
            {/* Ilustração autoral: não representa geografia ou dados reais. */}
            <svg viewBox="0 0 620 540" fill="none">
              <defs>
                <pattern
                  id="quadras"
                  width="66"
                  height="66"
                  patternTransform="rotate(-25)"
                  patternUnits="userSpaceOnUse"
                >
                  <rect
                    x="7"
                    y="7"
                    width="52"
                    height="52"
                    rx="5"
                    fill="#253c49"
                  />
                  <path d="M0 0H66V66" stroke="#55717b" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="620" height="540" fill="url(#quadras)" />
              <path
                d="M-40 130C80 130 119 232 216 243S346 152 403 183 410 329 490 338 580 259 670 287"
                stroke="#8ca9ab"
                strokeWidth="22"
              />
              <path
                d="M-40 130C80 130 119 232 216 243S346 152 403 183 410 329 490 338 580 259 670 287"
                stroke="#d4daca"
                strokeWidth="14"
              />
              <path
                d="M149-40C93 78 187 102 186 179S66 277 88 368 245 402 253 580"
                stroke="#8ca9ab"
                strokeWidth="14"
              />
              <path
                d="M149-40C93 78 187 102 186 179S66 277 88 368 245 402 253 580"
                stroke="#d4daca"
                strokeWidth="8"
              />
              <path
                d="M405-30C348 42 411 88 374 134S257 178 267 265 379 341 356 412 369 488 340 570H700V-30Z"
                fill="#75aaa9"
              />
              <path
                d="M439-30C382 42 445 88 408 134S291 178 301 265 413 341 390 412 403 488 374 570"
                stroke="#9bc4bf"
                strokeWidth="1.5"
              />
              <path
                d="M468-30C411 42 474 88 437 134S320 178 330 265 442 341 419 412 432 488 403 570"
                stroke="#9bc4bf"
                strokeWidth="1.5"
              />
              <path
                d="M497-30C440 42 503 88 466 134S349 178 359 265 471 341 448 412 461 488 432 570"
                stroke="#9bc4bf"
                strokeWidth="1.5"
              />
              <path
                d="m207 142 142 63M155 331l182 78"
                stroke="#d4daca"
                strokeWidth="9"
              />
              <g fill="#e8f194" stroke="#1b323f" strokeWidth="5">
                <circle cx="191" cy="162" r="10" />
                <circle cx="148" cy="353" r="10" />
                <circle cx="291" cy="388" r="10" />
              </g>
            </svg>
            <span className="mapa-legenda legenda-saude">
              <Icone nome="mais" /> Saúde
            </span>
            <span className="mapa-legenda legenda-obras">
              <Icone nome="pautas" /> Obras
            </span>
            <span className="mapa-legenda legenda-secom">
              <span className="ponto-mapa" /> Secom
            </span>
          </div>
          <div className="apresentacao-base">
            <span>
              Sugestões, decisões e publicações.
              <br />
              Cada pauta com seu caminho registrado.
            </span>
            <span className="mapa-coordenada">
              LS / SECOM
              <br />
              Ilustração conceitual
            </span>
          </div>
        </aside>
      </main>
    </div>
  );
}
