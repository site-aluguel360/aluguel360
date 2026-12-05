import { IonButton, IonContent, IonInfiniteScroll, IonInfiniteScrollContent, IonPage, IonRefresher, IonRefresherContent, useIonRouter } from '@ionic/react';
import { homeOutline, searchOutline } from 'ionicons/icons';
import { ArrowUpDown, CheckSquare, ChevronRight, Eye, MessageSquare, Plus, Search, Square, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { messageOf } from '../../api/errors';
import { listingsApi } from '../../api/services';
import type { Listing } from '../../api/types';
import { EmptyState, ErrorState, LoadingList, OfflineBanner } from '../../components/States';
import { formatBRL, toNumber } from '../../domain/formatters';
import { alternarStatus, pendencias } from '../../domain/imovel';
import { statusInfo } from '../../domain/listingStatus';
import { coverOf, titleOf } from '../../domain/media';
import { useOnline } from '../../hooks/useOnline';
import { mockRating } from '../../mocks/engagement';
import { useLeads } from '../../state/leadsStore';
import { listingsStore, useListings } from '../../state/listingsStore';
import { Capa, cartao, SeloStatus, useAviso } from '../../ui/mk';

type Filtro = 'Todos' | 'Ativos' | 'Pausados' | 'Alugados' | 'Rascunhos';
const NO_FILTRO: Record<Filtro, (s: Listing['status']) => boolean> = {
  Todos: () => true,
  Ativos: (s) => s === 'PUBLICADO',
  Pausados: (s) => s === 'PAUSADO' || s === 'EXPIRADO',
  Alugados: (s) => s === 'ALUGADO',
  Rascunhos: (s) => s === 'RASCUNHO',
};
const ORDENS = { views: 'Views', price: 'Preço', leads: 'Leads' } as const;
type Ordem = keyof typeof ORDENS;
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** "Aba Meus Imóveis" do mockup: busca, ordenação, filtros e ações em lote. */
export default function Listings() {
  const router = useIonRouter();
  const online = useOnline();
  const avisar = useAviso();
  const { items, next, status, error } = useListings();
  const leads = useLeads(items);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('Todos');
  const [ordem, setOrdem] = useState<Ordem>('views');
  const [lote, setLote] = useState(false);
  const [marcados, setMarcados] = useState<string[]>([]);
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => { void listingsStore.ensureLoaded(); }, []);

  const varios = items.length > 1;
  const contatos = (id: string) => leads.filter((l) => l.listingId === id).length;
  const visiveis = useMemo(() => {
    if (!varios) return items;
    const q = norm(busca.trim());
    const peso = (l: Listing) => (ordem === 'price' ? toNumber(l.aluguel)
      : ordem === 'leads' ? leads.filter((x) => x.listingId === l.id).length : l.views_count);
    return items
      .filter((l) => NO_FILTRO[filtro](l.status) && (!q || norm(`${l.titulo} ${l.property_address.bairro}`).includes(q)))
      .sort((a, b) => peso(b) - peso(a));
  }, [items, leads, busca, filtro, ordem, varios]);

  const filtros: Filtro[] = ['Todos', 'Ativos', 'Pausados', 'Alugados',
    ...(items.some((l) => l.status === 'RASCUNHO') ? ['Rascunhos' as const] : [])];

  async function alternar(l: Listing) {
    setOcupado(true);
    try { avisar(await alternarStatus(l)); await listingsStore.refresh(); }
    catch (e) { avisar(messageOf(e)); }
    finally { setOcupado(false); }
  }

  async function emLote(ativar: boolean) {
    const alvos = items.filter((l) => marcados.includes(l.id) && (ativar
      ? l.status !== 'PUBLICADO' && l.status !== 'ALUGADO' && !pendencias(l).length
      : l.status === 'PUBLICADO'));
    setOcupado(true);
    const res = await Promise.allSettled(alvos.map((l) => (ativar ? listingsApi.publish(l.id) : listingsApi.pause(l.id))));
    const ok = res.filter((r) => r.status === 'fulfilled').length;
    const fora = marcados.length - ok;
    avisar(`${ok} anúncio(s) ${ativar ? 'ativado(s)' : 'pausado(s)'}${fora ? `; ${fora} sem alteração` : ''}.`);
    await listingsStore.refresh();
    setOcupado(false); setMarcados([]); setLote(false);
  }

  const marcar = (id: string) => setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));

  return (
    <IonPage className="mk">
      <div className="bg-brand pt-topo pb-4 px-4 rounded-b-[22px] shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-white">{varios ? `Meus Imóveis (${items.length}${next ? '+' : ''})` : 'Meu Imóvel'}</h1>
            <p className="text-[11px] text-ice">Gerencie status, preços e desempenho</p>
          </div>
          <div className="flex items-center gap-1.5">
            {varios && (
              <button type="button" onClick={() => { setLote(!lote); setMarcados([]); }}
                className={`px-2.5 py-1.5 rounded-full text-[10px] font-bold ${lote ? 'bg-teal text-brand' : 'bg-white/12 text-white'}`}>
                {lote ? 'Cancelar' : 'Selecionar'}
              </button>
            )}
            <button type="button" onClick={() => router.push('/tabs/anunciar')}
              className="px-3 py-1.5 rounded-full bg-teal text-brand text-[11px] font-bold flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Novo
            </button>
          </div>
        </div>
        {varios && (
          <div className="flex gap-2">
            <label className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-soft absolute left-3 top-1/2 -translate-y-1/2" />
              <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por título ou bairro..." aria-label="Buscar imóveis"
                className="w-full h-9 pl-8 pr-3 rounded-full bg-white text-xs text-ink" />
            </label>
            <button type="button" aria-label={`Ordenar por ${ORDENS[ordem]}. Toque para mudar.`}
              onClick={() => setOrdem(ordem === 'views' ? 'price' : ordem === 'price' ? 'leads' : 'views')}
              className="px-3 h-9 rounded-full bg-white/12 text-white text-[10px] font-semibold flex items-center gap-1 shrink-0">
              <ArrowUpDown className="w-3 h-3 text-teal" /> {ORDENS[ordem]}
            </button>
          </div>
        )}
      </div>
      <OfflineBanner show={!online} cached={items.length > 0} />

      {varios && (
        <div className="px-4 pt-3 pb-1 flex gap-1.5 overflow-x-auto shrink-0 bg-canvas [scrollbar-width:none]" role="group" aria-label="Filtrar por situação">
          {filtros.map((f) => (
            <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap !border ${filtro === f ? 'bg-brand text-white border-brand' : 'bg-white text-soft border-gray-200'}`}>
              {f}
            </button>
          ))}
        </div>
      )}

      {lote && (
        <div className="px-4 pt-2 bg-canvas">
          <div className="px-3 py-2 rounded-[12px] bg-brand text-white flex items-center justify-between text-xs">
            <span className="font-semibold">{marcados.length} selecionado(s)</span>
            <div className="flex gap-1.5">
              <button type="button" disabled={!marcados.length || ocupado || !online} onClick={() => emLote(true)}
                className="px-3 py-1.5 rounded-full bg-teal text-brand text-[10px] font-bold disabled:opacity-50">Ativar</button>
              <button type="button" disabled={!marcados.length || ocupado || !online} onClick={() => emLote(false)}
                className="px-3 py-1.5 rounded-full bg-white/20 text-white text-[10px] font-bold disabled:opacity-50">Pausar</button>
            </div>
          </div>
        </div>
      )}

      <IonContent className="mk-canvas">
        <IonRefresher slot="fixed" onIonRefresh={(e) => { void listingsStore.refresh().finally(() => e.detail.complete()); }}>
          <IonRefresherContent />
        </IonRefresher>
        <div className="px-4 pt-2.5 pb-8 space-y-2.5">
          {status === 'loading' && <LoadingList />}
          {status === 'error' && !items.length && <ErrorState message={error ?? ''} onRetry={listingsStore.refresh} />}
          {status === 'ready' && !items.length && (
            <EmptyState icon={homeOutline} title="Nenhum imóvel anunciado" text="Toque em “Novo” para criar o primeiro anúncio." />
          )}
          {items.length > 0 && !visiveis.length && (
            <EmptyState icon={searchOutline} title="Nenhum imóvel encontrado" text="Tente outra palavra ou outro filtro."
              action={<IonButton fill="outline" onClick={() => { setBusca(''); setFiltro('Todos'); }}>Limpar busca e filtros</IonButton>} />
          )}

          {visiveis.map((l) => {
            const { acao } = statusInfo(l.status);
            const nota = mockRating(items, l.id);
            const marcado = marcados.includes(l.id);
            return (
              <div key={l.id} className={`${cartao} relative flex items-center gap-3 p-3`}>
                {/* Cobre o card inteiro; "Pausar"/"Ativar" fica por cima. */}
                <button type="button" className="absolute inset-0 rounded-[16px]" aria-label={`${lote ? 'Selecionar' : 'Abrir'} ${titleOf(l)}`}
                  aria-pressed={lote ? marcado : undefined} onClick={() => (lote ? marcar(l.id) : router.push(`/tabs/imoveis/${l.id}`))} />
                {lote && <span className="text-brand">{marcado ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}</span>}
                <Capa url={coverOf(l)} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <SeloStatus status={l.status} />
                    {acao && !lote && (
                      <button type="button" disabled={ocupado || !online} onClick={() => alternar(l)}
                        className="relative z-10 px-1 py-0.5 text-[10px] font-bold text-brand underline disabled:opacity-50">{acao}</button>
                    )}
                  </div>
                  <div className="text-xs font-bold text-ink truncate mt-1">{titleOf(l)}</div>
                  <div className="text-xs font-bold text-brand">{formatBRL(l.aluguel)}<span className="text-[10px] font-normal text-soft">/mês</span></div>
                  <div className="flex items-center gap-3 text-[10px] text-soft mt-1">
                    <span className="flex items-center gap-0.5" title="Visualizações"><Eye className="w-3 h-3 text-teal" /> {l.views_count}</span>
                    <span className="flex items-center gap-0.5" title="Contatos"><MessageSquare className="w-3 h-3 text-teal" /> {contatos(l.id)}</span>
                    <span className="flex items-center gap-0.5" title="Nota"><Star className="w-3 h-3 fill-teal text-teal" /> {nota.total ? nota.media.toFixed(1) : '—'}</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
              </div>
            );
          })}
        </div>
        <IonInfiniteScroll disabled={!next} onIonInfinite={(e) => { void listingsStore.loadMore().finally(() => e.target.complete()); }}>
          <IonInfiniteScrollContent />
        </IonInfiniteScroll>
      </IonContent>
    </IonPage>
  );
}
