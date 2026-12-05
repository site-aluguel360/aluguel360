import { IonContent, IonPage, IonSpinner, useIonAlert, useIonRouter } from '@ionic/react';
import { alertCircleOutline } from 'ionicons/icons';
import { ExternalLink, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { messageOf } from '../api/errors';
import { listingsApi, mediaApi, propertiesApi } from '../api/services';
import type { Listing } from '../api/types';
import { EmptyState, OfflineBanner } from '../components/States';
import { alternarStatus } from '../domain/imovel';
import { FEATURES } from '../domain/labels';
import { statusInfo } from '../domain/listingStatus';
import { titleOf } from '../domain/media';
import { CamposEndereco, ChipsTipo, GradeComodidades, ListaComodos } from '../features/anunciar/Etapas';
import { doListing, type Anuncio } from '../features/anunciar/modelo';
import { useCep } from '../features/anunciar/useCep';
import { AbaAnuncio } from '../features/imoveis/AbaAnuncio';
import { AbaMidias, type Executar } from '../features/imoveis/AbaMidias';
import { assinaturaDoAnuncio, imovelDoAnuncio } from '../features/imoveis/imovelDoAnuncio';
import { alteracoes, camposDaSecao, daSecao, problemas, temAlteracao, type ErrosEdicao, type Secao } from '../features/imoveis/salvar';
import { useOnline } from '../hooks/useOnline';
import { excluidos } from '../state/excluidos';
import { useLeads } from '../state/leadsStore';
import { listingsStore, useListings } from '../state/listingsStore';
import { cartao, useAviso } from '../ui/mk';

const ABAS: { id: Secao; rotulo: string; salvar?: string; salvo?: string }[] = [
  { id: 'listing', rotulo: 'Anúncio', salvar: 'Salvar alterações do anúncio', salvo: 'Alterações do anúncio salvas!' },
  { id: 'property', rotulo: 'Cômodos', salvar: 'Salvar cômodos', salvo: 'Medidas e cômodos atualizados!' },
  { id: 'address', rotulo: 'Endereço', salvar: 'Salvar endereço', salvo: 'Endereço do imóvel atualizado!' },
  { id: 'media', rotulo: 'Mídias' },
  { id: 'features', rotulo: 'Comodidades', salvar: 'Salvar comodidades', salvo: 'Comodidades e regras atualizadas!' },
];

const rotulo = 'block text-[11px] font-semibold text-ink';

/**
 * "Edição Completa" do mockup, ligada a /listings/{id}/, /properties/{id}/ e /media/.
 * Os dados vêm de /listings/mine/ porque GET /listings/{id}/ não encontra rascunho nem pausado.
 */
export default function ListingDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useIonRouter();
  const { items, status } = useListings();
  useEffect(() => { void listingsStore.ensureLoaded(); }, []);
  const l = items.find((x) => x.id === id);
  const voltar = useCallback(() => router.push('/tabs/imoveis', 'back'), [router]);

  if (l) return <IonPage className="mk"><Edicao key={l.id} l={l} voltar={voltar} /></IonPage>;
  return (
    <IonPage className="mk">
      <div className="bg-brand pt-topo pb-3.5 px-4">
        <button type="button" onClick={voltar} className="px-3 py-1.5 rounded-full bg-ice text-ink text-xs font-bold">&lt;&lt; Voltar</button>
      </div>
      <IonContent className="mk-canvas">
        {status === 'loading' || status === 'idle' ? <div className="state"><IonSpinner aria-label="Carregando" /></div>
          : <EmptyState icon={alertCircleOutline} title="Este anúncio não está mais disponível" />}
      </IonContent>
    </IonPage>
  );
}

function Edicao({ l, voltar }: { l: Listing; voltar: () => void }) {
  const router = useIonRouter();
  const online = useOnline();
  const avisar = useAviso();
  const [alert] = useIonAlert();
  const { items } = useListings();
  const contatos = useLeads(items).filter((x) => x.listingId === l.id).length;

  const [secao, setSecao] = useState<Secao>('listing');
  const [f, setF] = useState<Anuncio>(() => doListing(l));
  const [erros, setErros] = useState<ErrosEdicao>({});
  const [ocupado, setOcupado] = useState('');
  const [excluindo, setExcluindo] = useState(false);
  /** undefined: procurando; null: não deu para identificar o imóvel com segurança. */
  const [imovel, setImovel] = useState<string | null | undefined>(undefined);
  const [falhaImovel, setFalhaImovel] = useState('');

  const mudar = useCallback((parte: Partial<Anuncio>) => { setF((d) => ({ ...d, ...parte })); setErros({}); }, []);
  const cep = useCep(mudar, setF);

  const identificar = useCallback(() => {
    setImovel(undefined); setFalhaImovel('');
    imovelDoAnuncio(l).then(setImovel).catch((e) => { setImovel(null); setFalhaImovel(messageOf(e)); });
    // Identifica uma vez, com os dados com que a tela abriu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [l.id]);
  useEffect(identificar, [identificar]);

  const parado = !!ocupado || !online;
  const aba = ABAS.find((a) => a.id === secao)!;

  /** Executa uma ação na API, recarrega a carteira e avisa o resultado. */
  const executar: Executar = async (nome, fn) => {
    setOcupado(nome);
    try {
      const msg = await fn((texto) => setOcupado(`${nome} ${texto}`));
      await listingsStore.refresh();
      avisar(msg);
    } catch (e) {
      await listingsStore.refresh(); // parte da ação pode ter chegado ao servidor
      avisar(messageOf(e));
    } finally { setOcupado(''); }
  };

  function salvar() {
    const p = problemas(l, f, secao);
    if (p) { setErros(p); avisar(Object.values(p)[0]!); return; }
    const d = alteracoes(l, daSecao(l, f, secao));
    if (!d.imovel && !d.anuncio) return avisar('Nada foi alterado.');
    if (d.imovel && !imovel) return avisar('Os dados do imóvel não podem ser alterados neste anúncio.');
    void executar('salvar', async () => {
      if (d.imovel) await propertiesApi.update(imovel!, d.imovel);
      if (d.anuncio) await listingsApi.update(l.id, d.anuncio);
      await listingsStore.refresh();
      // A aba salva passa a mostrar o que o servidor guardou; as outras mantêm o que foi digitado.
      const novo = listingsStore.find(l.id);
      if (novo) setF((atual) => ({ ...atual, ...camposDaSecao(doListing(novo), secao) }));
      return aba.salvo!;
    });
  }

  function sair() {
    if (!temAlteracao(l, f)) return voltar();
    void alert({
      header: 'Sair sem salvar?', message: 'Há alterações que ainda não foram salvas.',
      buttons: [{ text: 'Continuar editando', role: 'cancel' }, { text: 'Sair', role: 'destructive', handler: voltar }],
    });
  }

  function excluir() {
    setExcluindo(false);
    void (async () => {
      setOcupado('excluir');
      try {
        const id = await imovelDoAnuncio(l);
        // Outro anúncio ativo do mesmo imóvel impede apagar o cadastro físico.
        const emUso = items.some((x) => x.id !== l.id && x.status !== 'EXPIRADO' && assinaturaDoAnuncio(x) === assinaturaDoAnuncio(l));
        if (l.status !== 'EXPIRADO') await listingsApi.end(l.id);
        if (id && !emUso) await propertiesApi.remove(id);
        await Promise.allSettled(l.medias.map((m) => mediaApi.remove(m.id)));
        excluidos.marcar(l.id);
        avisar(id && !emUso ? `Imóvel "${titleOf(l)}" excluído!` : 'Anúncio excluído. O cadastro do imóvel foi mantido.');
        voltar();
        await listingsStore.refresh();
      } catch (e) {
        avisar(messageOf(e));
        await listingsStore.refresh();
      } finally { setOcupado(''); }
    })();
  }

  const comuns = { dados: f, mudar, erros };
  const { acao } = statusInfo(l.status);
  const textoStatus = l.status === 'ALUGADO' ? 'Contrato ativo' : acao === 'Pausar' ? 'Pausar anúncio'
    : acao === 'Publicar' ? 'Publicar anúncio' : 'Reativar anúncio';
  const doImovel = secao === 'property' || secao === 'address' || secao === 'features';
  const ativas = FEATURES.filter((x) => f.comodidades[x.value]).length;

  return (
    <>
      <div className="bg-brand pt-topo pb-3 px-4 space-y-2.5 shadow-sm">
        <div className="flex items-center justify-between">
          <button type="button" onClick={sair} className="px-3 py-1.5 rounded-full bg-ice text-ink text-xs font-bold">&lt;&lt; Voltar</button>
          <button type="button" onClick={() => router.push(`/previa/${l.id}`)}
            className="px-3 py-1.5 rounded-full bg-teal text-brand text-[11px] font-bold flex items-center gap-1">
            <ExternalLink className="w-3 h-3" /> Prévia Inquilino
          </button>
        </div>
        <div className="flex gap-1 overflow-x-auto [scrollbar-width:none]" role="tablist" aria-label="Seções da edição">
          {ABAS.map((a) => (
            <button key={a.id} type="button" role="tab" aria-selected={secao === a.id}
              onClick={(e) => { setSecao(a.id); setErros({}); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }}
              className={`px-2.5 py-1.5 rounded-full text-[10px] font-bold whitespace-nowrap ${secao === a.id ? 'bg-teal text-brand' : 'bg-white/10 text-ice'}`}>
              {a.rotulo}
            </button>
          ))}
        </div>
      </div>
      <OfflineBanner show={!online} />

      <IonContent className="mk-canvas">
        <div className="px-4 pt-3 pb-8 space-y-2.5">
          <div className={`${cartao} p-3 space-y-2.5`}>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${l.status === 'PUBLICADO' ? 'bg-ice text-brand' : l.status === 'ALUGADO' ? 'bg-brand text-white' : 'bg-gray-200 text-soft'}`}>
                  {l.status === 'PUBLICADO' ? 'Publicado' : statusInfo(l.status).label}
                </span>
                <span className="text-[10px] text-soft">{l.views_count} views • {contatos} leads</span>
              </div>
              <div className="text-xs font-bold text-ink truncate mt-0.5">{titleOf(l)}</div>
            </div>
            <div className="pt-2 !border-t border-gray-100">
              <button type="button" disabled={parado || !acao} onClick={() => void executar('status', () => alternarStatus(l))}
                className={`w-full h-9 px-3 rounded-full text-[11px] font-bold !border ${!acao ? 'bg-gray-100 border-gray-200 text-gray-400' : acao === 'Pausar' ? 'bg-canvas border-brand/30 text-brand' : 'bg-teal border-teal text-brand'}`}>
                {textoStatus}
              </button>
            </div>
          </div>

          {doImovel && imovel === undefined && <p className="text-[11px] text-soft text-center" role="status">Identificando o imóvel…</p>}
          {doImovel && imovel === null && (
            <div className="attention text-[11px]" role="note">
              {falhaImovel
                ? <>{falhaImovel} <button type="button" className="font-bold underline" onClick={identificar}>Tentar de novo</button></>
                : 'Não foi possível identificar com segurança o imóvel deste anúncio. Cômodos, endereço e comodidades ficam bloqueados.'}
            </div>
          )}

          <div className={`${cartao} p-3.5 space-y-2.5`} role="tabpanel" aria-label={aba.rotulo}>
            {secao === 'listing' && <AbaAnuncio f={f} mudar={mudar} erros={erros} />}

            {secao === 'property' && (
              <fieldset disabled={!imovel} className="mx-0 min-w-0 border-0 p-0 space-y-2.5 disabled:opacity-60">
                <ChipsTipo {...comuns} />
                <label className={rotulo}>Área total (m²)
                  <input inputMode="decimal" value={f.area} onChange={(e) => mudar({ area: e.target.value })}
                    className="mt-0.5 block w-full h-9 px-2.5 text-xs font-bold text-brand rounded-[8px] !border border-brand" />
                </label>
                <div>
                  <span className={`${rotulo} mb-1`}>Cômodos do imóvel</span>
                  <ListaComodos dados={f} mudar={mudar} />
                </div>
              </fieldset>
            )}

            {secao === 'address' && (
              <fieldset disabled={!imovel} className="mx-0 min-w-0 border-0 p-0 space-y-2.5 disabled:opacity-60">
                <CamposEndereco {...comuns} {...cep} />
              </fieldset>
            )}

            {secao === 'media' && <AbaMidias l={l} imovel={imovel} parado={parado} ocupado={ocupado} executar={executar} avisar={avisar} />}

            {secao === 'features' && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-brand">Comodidades e Regras</h3>
                    <p className="text-[10px] text-soft">Diferenciais estruturais e observações do anúncio</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-ice/70 text-brand text-[10px] font-bold shrink-0">{ativas} ativa{ativas === 1 ? '' : 's'}</span>
                </div>
                <fieldset disabled={!imovel} className="mx-0 min-w-0 border-0 p-0 disabled:opacity-60">
                  <GradeComodidades dados={f} mudar={mudar} />
                </fieldset>
                <label className={`${rotulo} pt-1 !border-t border-gray-100`}>Informações relevantes
                  <textarea rows={4} value={f.extraInfo} onChange={(e) => mudar({ extraInfo: e.target.value })}
                    placeholder="Informe regras de convivência, condições para pets, medidores individuais..."
                    className="mt-0.5 block w-full p-2 text-xs font-normal rounded-[8px] !border border-brand leading-relaxed resize-none" />
                </label>
              </>
            )}

            {aba.salvar && (
              <button type="button" disabled={parado} onClick={salvar} className="w-full h-9 rounded-full bg-brand text-white text-xs font-bold disabled:opacity-60">
                {ocupado === 'salvar' ? 'Salvando…' : aba.salvar}
              </button>
            )}
          </div>

          <div className="pt-1.5 pb-2">
            <button type="button" disabled={parado} onClick={() => setExcluindo(true)}
              className="w-full h-9 rounded-full bg-white !border border-coral/45 text-coral text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-60">
              <Trash2 className="w-3.5 h-3.5" /> {ocupado === 'excluir' ? 'Excluindo…' : 'Excluir imóvel'}
            </button>
          </div>
        </div>
      </IonContent>

      {excluindo && (
        <div className="absolute inset-0 z-40 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div role="alertdialog" aria-modal="true" aria-labelledby="excluir-titulo" className="bg-white w-full rounded-[20px] p-4 shadow-xl space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-coral/15 text-coral flex items-center justify-center shrink-0"><Trash2 className="w-4 h-4" /></span>
              <div>
                <h4 id="excluir-titulo" className="m-0 text-xs font-bold text-ink">Excluir imóvel e anúncio?</h4>
                <p className="text-[10px] text-soft">Esta ação não poderá ser desfeita.</p>
              </div>
            </div>
            <p className="text-[11px] text-soft leading-relaxed bg-canvas p-2.5 rounded-[10px]">
              Você está prestes a remover <b className="text-ink">{titleOf(l)}</b>. O anúncio sai do ar e as fotos e o vídeo são apagados.
            </p>
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setExcluindo(false)} className="flex-1 h-9 rounded-full bg-ice text-ink text-xs font-bold">Manter imóvel</button>
              <button type="button" onClick={excluir} className="flex-1 h-9 rounded-full bg-coral text-white text-xs font-bold">Sim, excluir</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
