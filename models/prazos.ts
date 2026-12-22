export type Calendario = {
  ano_inicial: number;
  ano_final: number;
  feriados: string[];
};
export type Periodo = { inicio: string; fim: string };

export function dataLocal(instante: string | Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(instante));
}

export function validarData(data: string): void {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(data) ||
    Number.isNaN(Date.parse(data)) ||
    new Date(`${data}T12:00:00Z`).toISOString().slice(0, 10) !== data
  )
    throw new Error("Data inválida.");
}

export function proximaData(data: string): string {
  validarData(data);
  const valor = new Date(`${data}T12:00:00Z`);
  valor.setUTCDate(valor.getUTCDate() + 1);
  return valor.toISOString().slice(0, 10);
}

export function util(data: string, calendario: Calendario): boolean {
  validarData(data);
  const ano = Number(data.slice(0, 4));
  if (ano < calendario.ano_inicial || ano > calendario.ano_final)
    throw new Error(`Calendário sem cobertura para ${ano}.`);
  const dia = new Date(`${data}T12:00:00Z`).getUTCDay();
  return dia !== 0 && dia !== 6 && !calendario.feriados.includes(data);
}

export function vencimento(
  inicio: string,
  dias: number,
  calendario: Calendario,
): string {
  util(inicio, calendario);
  if (!Number.isInteger(dias) || dias < 1) throw new Error("Prazo inválido.");
  let data = inicio;
  let restantes = dias;
  while (restantes > 0) {
    data = proximaData(data);
    if (util(data, calendario)) restantes--;
  }
  return data;
}

// A união das datas evita duplicação quando há mais de uma passagem no mesmo dia.
export function acumulado(periodos: Periodo[], calendario: Calendario): number {
  const datas = new Set<string>();
  for (const { inicio, fim } of periodos) {
    util(inicio, calendario);
    util(fim, calendario);
    if (fim < inicio) throw new Error("Período inválido.");
    for (let data = proximaData(inicio); data <= fim; data = proximaData(data))
      if (util(data, calendario)) datas.add(data);
  }
  return datas.size;
}

export function antecedencia(
  envio: string,
  evento: string,
  calendario: Calendario,
): number {
  util(envio, calendario);
  util(evento, calendario);
  let total = 0;
  for (let data = proximaData(envio); data < evento; data = proximaData(data))
    if (util(data, calendario)) total++;
  return total;
}

export function prazoReenvio(
  data: string,
  total: number,
  calendario: Calendario,
): string {
  return vencimento(data, Math.max(1, 2 - total), calendario);
}

export function atrasada(vencimento: string | null, hoje: string): boolean {
  return vencimento !== null && hoje > vencimento;
}
