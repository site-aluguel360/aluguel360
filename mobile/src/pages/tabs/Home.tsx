import { IonButton, useIonRouter } from '@ionic/react';
import { homeOutline } from 'ionicons/icons';
import { Bell, Building2, Check, ChevronDown, Eye, Sparkles, Users, Wallet, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DemoDataNote } from '../../components/DemoDataNote';
import { EmptyState, ErrorState, LoadingList } from '../../components/States';
import { formatBRL, toNumber } from '../../domain/formatters';
import { barras, PERIODOS, type Periodo } from '../../domain/grafico';
import { enderecoDe } from '../../domain/imovel';
import { coverOf, titleOf } from '../../domain/media';
import { useLeads } from '../../state/leadsStore';
import { listingsStore, useListings } from '../../state/listingsStore';
import { Capa, cartao, Logo, SeloStatus, Tela } from '../../ui/mk';

const inteiro = new Intl.NumberFormat('pt-BR');

/** "Aba Início" do mockup: painel estilo Google Ads, para 1 ou N imóveis. */
export default function Home() {
  const router = useIonRouter();
  const { items, status, error } = useListings();
  const leads = useLeads(items);
  const [escopo, setEscopo] = useState('ALL');
  const [aberto, setAberto] = useState(false);
  const [periodo, setPeriodo] = useState<Periodo>('7d');
  useEffect(() => { void listingsStore.ensureLoaded(); }, []);

  const varios = items.length > 1;
  const alvo = varios ? items.find((l) => l.id === escopo) ?? null : null;
  const noEscopo = alvo ? [alvo] : items;
  const unico = items.length === 1 ? items[0] : null;

  const views = noEscopo.reduce((a, l) => a + l.views_count, 0);
  const contatos = leads.filter((l) => noEscopo.some((i) => i.id === l.listingId)).length;
  const alugados = noEscopo.filter((l) => l.status === 'ALUGADO').length;
  const potencial = noEscopo
    .filter((l) => l.status === 'PUBLICADO' || l.status === 'ALUGADO')
    .reduce((a, l) => a + toNumber(l.aluguel), 0);
  const notas = noEscopo.map((l) => l.quality_score).filter((n): n is number => n !== null);
  const score = notas.length ? Math.round((notas.reduce((a, n) => a + n, 0) / notas.length) * 10) : null;
  const grafico = barras(views, periodo);
  const maior = Math.max(1, ...grafico.map((b) => b.views));
  const semVideo = noEscopo.find((l) => !l.medias.some((m) => m.tipo === 'VIDEO') && l.status !== 'ALUGADO' && l.status !== 'EXPIRADO');
  const abrir = (id: string) => router.push(`/tabs/imoveis/${id}`);

  const opcao = (id: string, texto: string) => {
    const ativa = id === (alvo?.id ?? 'ALL');
    return (
      <button key={id} type="button" role="option" aria-selected={ativa} onClick={() => { setEscopo(id); setAberto(false); }}
        className={`w-full px-3.5 py-2.5 text-left text-xs flex items-center justify-between gap-2 ${ativa ? 'bg-ice/50 font-bold text-brand' : 'text-ink'}`}>
        <span className="truncate">{texto}</span>
        {ativa && <Check className="w-3.5 h-3.5 text-brand shrink-0" />}
      </button>
    );
  };

  const topo = (
    <div className="relative z-20 bg-brand pt-topo pb-4 px-4 rounded-b-[24px] shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <Logo />
        <button type="button" onClick={() => router.push('/tabs/interessados')} aria-label="Contatos recebidos"
          className="relative p-2.5 rounded-full bg-white/10 text-white">
          <Bell className="w-4 h-4" />
          {leads.some((l) => l.naoLido) && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-teal" />}
        </button>
      </div>

      {varios && (
        <div className="relative">
          <button type="button" aria-expanded={aberto} onClick={() => setAberto(!aberto)}
            className="w-full px-3 py-2.5 rounded-[12px] bg-white/12 !border border-white/15 text-white flex items-center justify-between gap-2 text-xs font-semibold">
            <span className="truncate">{alvo ? titleOf(alvo) : `Todos os imóveis (${items.length} unidades)`}</span>
            <ChevronDown className="w-4 h-4 text-teal shrink-0" />
          </button>
          {aberto && (
            <div role="listbox" className="absolute left-0 right-0 mt-1.5 bg-white rounded-[14px] shadow-xl py-1.5 z-30 max-h-56 overflow-y-auto">
              {opcao('ALL', `Todos os imóveis (${items.length})`)}
              {items.map((l) => opcao(l.id, titleOf(l)))}
            </div>
          )}
        </div>
      )}

      <div className="flex gap-1.5" role="group" aria-label="Período">
        {PERIODOS.map((p) => (
          <button key={p.id} type="button" aria-pressed={periodo === p.id} onClick={() => setPeriodo(p.id)}
            className={`px-3 py-1.5 rounded-full text-[11px] ${periodo === p.id ? 'bg-teal text-brand font-bold' : 'bg-white/10 text-ice font-semibold'}`}>
            {p.rotulo}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <Tela topo={topo} atualizar={listingsStore.refresh}>
      {status === 'loading' && <LoadingList rows={2} />}
      {status === 'error' && !items.length && <ErrorState message={error ?? ''} onRetry={listingsStore.refresh} />}
      {status === 'ready' && !items.length && (
        <EmptyState icon={homeOutline} title="Você ainda não anunciou imóveis" text="Anuncie o primeiro em 6 passos."
          action={<IonButton onClick={() => router.push('/tabs/anunciar')}>Anunciar imóvel</IonButton>} />
      )}

      {items.length > 0 && (
        <>
          {unico && (
            <div className={`${cartao} p-3.5 space-y-2.5`}>
              <div className="flex items-center gap-3">
                <Capa url={coverOf(unico)} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <SeloStatus status={unico.status} className="text-[10px]" />
                    <span className="text-xs font-bold text-brand">{formatBRL(unico.aluguel)}/mês</span>
                  </div>
                  <h2 className="text-xs font-bold text-ink truncate mt-1">{titleOf(unico)}</h2>
                  <p className="text-[10px] text-soft truncate">{enderecoDe(unico)}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button type="button" onClick={() => abrir(unico.id)} className="py-2 rounded-full bg-brand text-white text-[11px] font-bold">Editar Anúncio</button>
                <button type="button" onClick={() => router.push(`/previa/${unico.id}`)} className="py-2 rounded-full bg-ice text-brand text-[11px] font-bold">Ver como inquilino</button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <Kpi rotulo="Visualizações" Icone={Eye} valor={inteiro.format(views)} nota="Total acumulado" />
            <Kpi rotulo="Contatos (Leads)" Icone={Users} valor={inteiro.format(contatos)} nota="WhatsApp + Chat" />
            <Kpi rotulo="Ocupação" Icone={Building2} valor={`${Math.round((alugados / noEscopo.length) * 100)}%`}
              nota={`${alugados} de ${noEscopo.length} alugado${alugados === 1 ? '' : 's'}`} />
            <Kpi rotulo="Potencial Mensal" Icone={Wallet} valor={formatBRL(potencial)} nota="Aluguéis ativos" destaque />
          </div>

          <div className={`${cartao} p-4`}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-xs font-bold text-ink">Desempenho dos Anúncios</h3>
                <p className="text-[10px] text-soft">Visualizações por período</p>
              </div>
              {score !== null && <span className="px-2 py-0.5 rounded-full bg-ice/60 text-brand text-[10px] font-bold">Score {score}%</span>}
            </div>
            <div className="flex gap-2 items-end h-28 pt-2">
              {grafico.map((b) => (
                <div key={b.rotulo} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <span className="text-[9px] font-bold text-brand">{b.views}</span>
                  <div className="w-full bg-canvas rounded-t-md h-20 flex items-end overflow-hidden">
                    <div className="w-full bg-teal rounded-t-md transition-all duration-300"
                      style={{ height: `${b.views ? Math.max(18, (b.views / maior) * 100) : 0}%` }} />
                  </div>
                  <span className="text-[9px] text-soft font-medium">{b.rotulo}</span>
                </div>
              ))}
            </div>
          </div>

          {semVideo && (
            <div className="bg-white p-3.5 rounded-[16px] !border border-teal/50 flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-ice text-brand flex items-center justify-center shrink-0"><Sparkles className="w-4 h-4" /></div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-brand">Oportunidade de Destaque</div>
                <p className="text-[11px] text-soft leading-snug mt-0.5">
                  Adicione um vídeo tour em <span className="font-semibold text-ink">{titleOf(semVideo)}</span> para receber até 2x mais contatos.
                </p>
                <button type="button" onClick={() => abrir(semVideo.id)} className="mt-2 px-3 py-1.5 rounded-full bg-brand text-white text-[10px] font-bold">
                  Otimizar anúncio agora
                </button>
              </div>
            </div>
          )}

          <DemoDataNote text="Contatos são de demonstração, e a divisão do gráfico por período é ilustrativa: a API ainda não informa esses dados." />
        </>
      )}
    </Tela>
  );
}

function Kpi({ rotulo, Icone, valor, nota, destaque }: { rotulo: string; Icone: LucideIcon; valor: string; nota: string; destaque?: boolean }) {
  return (
    <div className={`${cartao} p-3.5`}>
      <div className="flex items-center justify-between text-soft mb-1">
        <span className="text-[11px] font-medium">{rotulo}</span>
        <Icone className="w-3.5 h-3.5 text-teal" />
      </div>
      <div className={`font-bold ${destaque ? 'text-base text-brand' : 'text-lg text-ink'}`}>{valor}</div>
      <div className="text-[10px] text-soft mt-0.5">{nota}</div>
    </div>
  );
}
