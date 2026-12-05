import { useIonRouter } from '@ionic/react';
import { starOutline } from 'ionicons/icons';
import { Settings, ShieldCheck, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSession } from '../../auth/SessionContext';
import { DemoDataNote } from '../../components/DemoDataNote';
import { EmptyState, LoadingList } from '../../components/States';
import { initials } from '../../domain/formatters';
import { titleOf } from '../../domain/media';
import { mockReviews } from '../../mocks/engagement';
import { leadsStore, useSessaoLeads } from '../../state/leadsStore';
import { useListings } from '../../state/listingsStore';
import { cartao, Tela, useAviso } from '../../ui/mk';

const Estrelas = ({ n, className }: { n: number; className: string }) => (
  <span className="flex text-teal gap-0.5" aria-label={`Nota ${n.toFixed(1)} de 5`}>
    {[1, 2, 3, 4, 5].map((i) => <Star key={i} aria-hidden="true" className={`${className} ${i <= Math.round(n) ? 'fill-teal' : ''}`} />)}
  </span>
);

/** "Aba Reputação & Conta" do mockup. Avaliações simuladas (ver mocks/engagement.ts). */
export default function Reputation() {
  const router = useIonRouter();
  const avisar = useAviso();
  const { user } = useSession();
  const { items, status } = useListings();
  const { replicas } = useSessaoLeads();
  const [filtro, setFiltro] = useState('ALL');
  const [respondendo, setRespondendo] = useState<string | null>(null);
  const [texto, setTexto] = useState('');

  const todas = useMemo(() => mockReviews(items), [items]);
  const visiveis = filtro === 'ALL' ? todas : todas.filter((r) => r.listingId === filtro);
  const total = visiveis.length;
  const media = total ? visiveis.reduce((a, r) => a + r.nota, 0) / total : 0;
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);
  const abrirPerfil = () => router.push('/tabs/perfil');

  function responder(id: string) {
    if (!texto.trim()) return;
    leadsStore.replicar(id, texto.trim());
    setRespondendo(null); setTexto('');
    avisar('Demonstração: a resposta ainda não é publicada na avaliação.');
  }

  const topo = (
    <div className="bg-brand pt-topo pb-5 px-4 rounded-b-[24px] shadow-sm flex items-center justify-between gap-3 text-white">
      <button type="button" onClick={abrirPerfil} className="flex items-center gap-3 min-w-0 text-left">
        <span className="w-11 h-11 rounded-full bg-teal text-brand font-bold text-base flex items-center justify-center shrink-0">{initials(user?.nome)}</span>
        <span className="min-w-0">
          <span className="block text-sm font-bold truncate">{user?.nome || 'Sem nome'}</span>
          <span className="text-[11px] text-ice flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-teal shrink-0" />
            {user?.email_verificado ? 'Proprietário Verificado' : 'Proprietário'} ({items.length} {items.length === 1 ? 'imóvel' : 'imóveis'})
          </span>
        </span>
      </button>
      <button type="button" onClick={abrirPerfil} aria-label="Abrir perfil e conta" className="p-2.5 rounded-full bg-white/10"><Settings className="w-4 h-4" /></button>
    </div>
  );

  return (
    <Tela topo={topo} corpo="px-4 pt-4 pb-8 space-y-4">
      {items.length > 1 && (
        <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none]" role="group" aria-label="Filtrar por imóvel">
          {[['ALL', 'Reputação Geral'], ...items.map((l) => [l.id, titleOf(l)])].map(([id, nome]) => (
            <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)}
              className={`shrink-0 max-w-48 truncate px-3 py-1.5 rounded-full text-[11px] font-semibold !border ${filtro === id ? 'bg-brand text-white border-brand' : 'bg-white text-soft border-gray-200'}`}>
              {nome}
            </button>
          ))}
        </div>
      )}
      <DemoDataNote />
      {status === 'loading' && <LoadingList rows={2} />}

      <div className={`${cartao} p-4`}>
        <div className="flex items-center gap-4 mb-3">
          <div className="text-4xl font-bold text-teal">{total ? media.toFixed(1) : '—'}</div>
          <div>
            <Estrelas n={media} className="w-4 h-4" />
            <div className="text-[11px] text-soft mt-0.5">{total} {total === 1 ? 'avaliação' : 'avaliações'} {filtro === 'ALL' ? 'no portfólio' : 'nesta unidade'}</div>
          </div>
        </div>
        <div className="space-y-1.5">
          {[5, 4, 3, 2, 1, 0].map((n) => (
            <div key={n} className="flex items-center gap-2.5 text-[11px]">
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-brand rounded-full" style={{ width: `${pct(visiveis.filter((r) => r.nota === n).length)}%` }} />
              </div>
              <span className="w-6 text-right font-semibold text-soft">{n} ★</span>
            </div>
          ))}
        </div>
        {total > 0 && (
          <div className="mt-3 pt-2.5 !border-t border-gray-100 text-xs font-medium text-ink">
            Perfeito para <b className="text-brand">{pct(visiveis.filter((r) => r.nota >= 4).length)}%</b> dos usuários.
          </div>
        )}
      </div>

      <div className="space-y-2.5">
        <h3 className="text-xs font-bold text-ink">Avaliações recentes dos inquilinos</h3>
        {status !== 'loading' && !total && <EmptyState icon={starOutline} title="Nenhuma avaliação ainda" />}
        {visiveis.map((r) => {
          const resposta = replicas[r.id] || r.resposta;
          return (
            <div key={r.id} className={`${cartao} p-3.5 space-y-2`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-brand text-white text-[10px] font-bold flex items-center justify-center shrink-0">{initials(r.autor)}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-ink">{r.autor}</div>
                    <div className="flex items-center gap-1.5"><Estrelas n={r.nota} className="w-3 h-3" /><span className="text-[10px] text-soft truncate">• {r.listingTitulo}</span></div>
                  </div>
                </div>
                <span className="text-[10px] text-soft shrink-0">{r.quando}</span>
              </div>
              <p className="text-xs text-soft leading-relaxed">{r.comentario}</p>
              {resposta ? (
                <div className="p-2.5 rounded-[10px] bg-canvas !border-l-2 border-teal text-[11px] text-ink"><b className="text-brand">Sua resposta: </b>{resposta}</div>
              ) : respondendo === r.id ? (
                <form className="flex gap-1.5 pt-1" onSubmit={(e) => { e.preventDefault(); responder(r.id); }}>
                  <input autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escreva sua resposta pública..." aria-label={`Resposta a ${r.autor}`}
                    className="flex-1 min-w-0 px-3 py-1.5 text-xs rounded-full !border border-brand" />
                  <button type="submit" className="px-3 py-1.5 rounded-full bg-brand text-white text-[11px] font-bold">Enviar</button>
                </form>
              ) : (
                <button type="button" onClick={() => { setRespondendo(r.id); setTexto(''); }} className="py-1 text-[11px] font-bold text-brand">Responder avaliação</button>
              )}
            </div>
          );
        })}
      </div>

      <div className={`${cartao} p-3.5 flex items-center justify-between gap-2`}>
        <div>
          <div className="text-xs font-bold text-ink">Conta de Repasse Automático</div>
          <div className="text-[11px] text-soft">O cadastro de PIX ainda não está disponível.</div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-ice text-brand text-[10px] font-bold shrink-0">Em breve</span>
      </div>
    </Tela>
  );
}
