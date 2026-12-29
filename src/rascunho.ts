/** Textos começados e não enviados. Ficam no navegador até enviar, descartar ou reiniciar os dados. */
const PREFIXO = 'in-pulse-';

export function lerRascunho<T>(chave: string): T | null {
  try { return JSON.parse(localStorage.getItem(PREFIXO + chave) ?? 'null') as T | null; } catch { return null; }
}

/** `null` apaga. Sem espaço ou com o armazenamento bloqueado, segue sem rascunho. */
export function guardarRascunho(chave: string, valor: unknown) {
  try { if (valor === null) localStorage.removeItem(PREFIXO + chave); else localStorage.setItem(PREFIXO + chave, JSON.stringify(valor)); } catch { /* segue sem rascunho */ }
}

export function apagarRascunhos() {
  try { for (const k of Object.keys(localStorage)) if (k.startsWith(PREFIXO)) localStorage.removeItem(k); } catch { /* nada guardado */ }
}

export const chaveCandidatura = (tarefaId?: string, estudanteId?: string) => `candidatura:${tarefaId}:${estudanteId}`;
