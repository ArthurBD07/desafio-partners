"""Conferência independente dos valores esperados, não da aplicação.

Usa datetime/zoneinfo da biblioteca padrão para não repetir a implementação
TypeScript/SQL. Não prova RLS, autenticação ou integração com Supabase.
"""
import json
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent
DADOS = json.loads((ROOT / 'casos-prazos.json').read_text(encoding='utf-8'))
CAL = DADOS['calendario']
FERIADOS = {date.fromisoformat(d) for d in CAL['feriados']}
FUSO = ZoneInfo(DADOS['fuso'])

class CoberturaError(ValueError):
    pass

def coberta(d):
    if not CAL['ano_inicial'] <= d.year <= CAL['ano_final']:
        raise CoberturaError(f'Calendário sem cobertura para {d.year}')
    return d

def util(d):
    coberta(d)
    return d.weekday() < 5 and d not in FERIADOS

def datas(inicio, fim, incluir_fim=True):
    inicio, fim = coberta(date.fromisoformat(inicio)), coberta(date.fromisoformat(fim))
    return {d for n in range(1, max(0, (fim-inicio).days + int(incluir_fim)))
            if util(d := inicio + timedelta(days=n))}

def somar(inicio, quantidade):
    d = coberta(date.fromisoformat(inicio))
    for _ in range(quantidade):
        d += timedelta(days=1)
        while not util(d):
            d += timedelta(days=1)
    return d.isoformat()

def executar(caso):
    entrada, op = caso['entrada'], caso['operacao']
    if op == 'somar_uteis':
        return somar(entrada['inicio'], entrada['quantidade'])
    if op == 'contar_uteis':
        return len(datas(entrada['inicio'], entrada['fim'], entrada['incluir_fim']))
    if op == 'acumulado':
        acumuladas = set()
        for p in entrada['periodos']:
            acumuladas |= datas(p['inicio'], p['fim'])
        return len(acumuladas)
    if op == 'reenvio':
        return somar(entrada['inicio'], max(1, 2-entrada['acumulado']))
    local = datetime.fromisoformat(entrada['instante'].replace('Z', '+00:00')).astimezone(FUSO).date()
    if op == 'data_local':
        return local.isoformat()
    if op == 'atrasada':
        return bool(entrada['vence'] and date.fromisoformat(entrada['vence']) < local)
    raise ValueError(f'Operação desconhecida: {op}')

def main():
    ids = [c['id'] for c in DADOS['casos']]
    assert len(ids) == len(set(ids)), 'IDs duplicados'
    assert len(CAL['feriados']) == len(FERIADOS) == 22, 'Lista duplicada ou incompleta'
    erros = []
    for caso in DADOS['casos']:
        try:
            resultado = executar(caso)
            assert 'erro' not in caso, f"Esperava erro {caso.get('erro')}, recebeu {resultado!r}"
            assert resultado == caso['esperado'], f"Esperado {caso['esperado']!r}, recebeu {resultado!r}"
        except CoberturaError as exc:
            if caso.get('erro') != 'COBERTURA':
                erros.append(f"{caso['id']}: {exc}")
        except (AssertionError, ValueError) as exc:
            erros.append(f"{caso['id']}: {exc}")
    for erro in erros:
        print(f'FALHOU {erro}')
    print(f"{len(ids)-len(erros)}/{len(ids)} valores esperados conferidos independentemente.")
    print('Esta conferência NÃO executa a implementação do projeto.')
    raise SystemExit(bool(erros))

if __name__ == '__main__':
    main()
