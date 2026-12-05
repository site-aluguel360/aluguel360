import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { lookupCep } from '../../api/services';
import { isCep } from '../../domain/validators';
import type { Anuncio } from './modelo';

/**
 * Busca automática do endereço: dispara quando o CEP digitado chega a 8 números e cancela a
 * busca anterior se o CEP mudar. Só reage à digitação, nunca a um CEP já salvo.
 */
export function useCep(mudar: (parte: Partial<Anuncio>) => void, setDados: Dispatch<SetStateAction<Anuncio>>) {
  const [buscando, setBuscando] = useState(false);
  const [avisoCep, setAviso] = useState('');
  const busca = useRef<AbortController | null>(null);
  const ultimo = useRef('');

  const limpar = useCallback(() => {
    busca.current?.abort();
    ultimo.current = '';
    setBuscando(false); setAviso('');
  }, []);
  useEffect(() => () => busca.current?.abort(), []);

  async function onCep(cep: string) {
    mudar({ cep });
    if (cep === ultimo.current) return;
    limpar();
    if (!isCep(cep)) return;
    ultimo.current = cep;
    const ctrl = new AbortController();
    busca.current = ctrl;
    setBuscando(true);
    try {
      const r = await lookupCep(cep, ctrl.signal);
      if (ctrl.signal.aborted) return;
      if (!r) setAviso('CEP não encontrado. Preencha à mão.');
      // CEP geral de cidade pequena vem sem rua e bairro: mantém o que já foi digitado.
      else setDados((d) => ({ ...d, cidade: r.cidade, estado: r.estado, bairro: r.bairro || d.bairro, logradouro: r.logradouro || d.logradouro }));
    } catch {
      if (ctrl.signal.aborted) return;
      ultimo.current = ''; // permite tentar de novo
      setAviso('Não foi possível buscar agora. Preencha à mão.');
    }
    setBuscando(false);
  }

  return { onCep, buscando, avisoCep, limpar };
}
