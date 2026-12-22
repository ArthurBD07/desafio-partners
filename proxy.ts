import type { NextRequest } from "next/server";
import { renovarSessao } from "./models/renovar-sessao";

export async function proxy(request: NextRequest) {
  return renovarSessao(request);
}
export const config = { matcher: ["/sistema/:path*", "/entrar"] };
