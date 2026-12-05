import { IonContent, IonPage, useIonRouter, useIonViewWillEnter } from '@ionic/react';
import { Lock } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { messageOf } from '../../api/errors';
import { OfflineBanner } from '../../components/States';
import { checkFile, preparePhoto } from '../../domain/media';
import { useOnline } from '../../hooks/useOnline';
import { listingsStore, useListings } from '../../state/listingsStore';
import { useAviso } from '../../ui/mk';
import { PassoComodidades, PassoComodos, PassoEndereco, PassoFotos, PassoTexto, PassoValores, type Midia } from './Etapas';
import { CAPA, duplicar, ETAPAS, novoAnuncio, slotsDeFoto, ULTIMA, validar, type Anuncio, type Erros } from './modelo';
import { novaRemessa, publicar, type Arquivo } from './publicar';
import { useCep } from './useCep';

const SUCESSO = ULTIMA + 1;
const midiaDe = (blob: Blob, arquivo: string): Midia =>
  ({ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, blob, arquivo, url: URL.createObjectURL(blob) });
const soltar = (m?: Midia | null) => { if (m) URL.revokeObjectURL(m.url); };

/**
 * "+ Anunciar" do mockup: 6 etapas e tela de sucesso. Os dados ficam no aparelho até
 * "Publicar Anúncio" ou "Salvar como Rascunho", que criam imóvel e anúncio e enviam as mídias.
 */
export default function Anunciar() {
  const router = useIonRouter();
  const online = useOnline();
  const avisar = useAviso();
  const { items } = useListings();
  const [etapa, setEtapa] = useState(1);
  const [dados, setDados] = useState<Anuncio>(novoAnuncio);
  const [fotos, setFotos] = useState<Record<string, Midia>>({});
  const [extras, setExtras] = useState<Midia[]>([]);
  const [video, setVideo] = useState<Midia | null>(null);
  const [erros, setErros] = useState<Erros>({});
  const [falha, setFalha] = useState('');
  const [andamento, setAndamento] = useState('');
  const [preparando, setPreparando] = useState(false);
  const [rascunhoSalvo, setRascunhoSalvo] = useState(false);
  const remessa = useRef(novaRemessa());
  const conteudo = useRef<HTMLIonContentElement>(null);
  const enviando = andamento !== '';
  const slots = slotsDeFoto(dados.comodos);
  const faltam = slots.filter((s) => !fotos[s.id]).length;

  useEffect(() => { void listingsStore.ensureLoaded(); }, []);
  useEffect(() => { void conteudo.current?.scrollToTop?.(); }, [etapa]);

  // Libera as prévias quando a tela deixa de existir.
  const todas = useRef<Midia[]>([]);
  todas.current = [...Object.values(fotos), ...extras, ...(video ? [video] : [])];
  useEffect(() => () => todas.current.forEach(soltar), []);

  const mudar = useCallback((parte: Partial<Anuncio>) => {
    setDados((d) => ({ ...d, ...parte }));
    setErros({}); setFalha('');
  }, []);

  const cep = useCep(mudar, setDados);

  function recomecar() {
    todas.current.forEach(soltar);
    remessa.current = novaRemessa();
    setDados(novoAnuncio()); setFotos({}); setExtras([]); setVideo(null);
    setErros({}); setFalha(''); cep.limpar(); setEtapa(1);
  }

  // Como no mockup, voltar pela aba "Anunciar" começa no passo 1.
  useIonViewWillEnter(() => {
    if (enviando) return;
    if (etapa === SUCESSO) recomecar(); else setEtapa(1);
  }, [enviando, etapa]);

  function onDuplicar(id: string) {
    const origem = items.find((l) => l.id === id);
    if (!origem) return;
    cep.limpar();
    mudar(duplicar(dados, origem));
    avisar(`Dados copiados de "${origem.titulo?.trim() || 'Sem título'}"!`);
  }

  async function prepararFoto(arquivo: File): Promise<Midia | null> {
    const { blob, name } = await preparePhoto(arquivo);
    const problema = checkFile({ name, type: blob.type || arquivo.type, size: blob.size }, 'FOTO');
    if (problema) { avisar(problema); return null; }
    return midiaDe(blob, name);
  }

  async function onFoto(slot: string, arquivo: File) {
    setPreparando(true); setErros({});
    const m = await prepararFoto(arquivo);
    if (m) setFotos((f) => { soltar(f[slot]); return { ...f, [slot]: m }; });
    setPreparando(false);
  }

  async function onExtras(arquivos: File[]) {
    setPreparando(true);
    for (const a of arquivos) {
      const m = await prepararFoto(a);
      if (m) setExtras((x) => [...x, m]);
    }
    setPreparando(false);
  }

  function onVideo(arquivo: File) {
    const problema = checkFile(arquivo, 'VIDEO');
    if (problema) return avisar(problema);
    setVideo(midiaDe(arquivo, arquivo.name || 'video.mp4'));
    avisar('Vídeo Tour anexado!');
  }

  /** Só as fotos dos cômodos que continuam informados; a capa vai primeiro. */
  const arquivos = (): Arquivo[] => [
    ...slots.filter((s) => fotos[s.id]).map((s) => ({ ...fotos[s.id], nome: s.id === CAPA ? 'Capa' : s.rotulo, tipo: 'FOTO' as const })),
    ...extras.map((m) => ({ ...m, nome: 'Foto extra', tipo: 'FOTO' as const })),
    ...(video ? [{ ...video, nome: 'Vídeo Tour', tipo: 'VIDEO' as const }] : []),
  ];

  async function concluir(rascunho: boolean) {
    for (const n of rascunho ? [1, 5] : [1, 4, 5, ULTIMA]) {
      const e = validar(n, dados, faltam);
      if (Object.keys(e).length) { setEtapa(n); setErros(e); return; }
    }
    setFalha('');
    try {
      await publicar(dados, arquivos(), remessa.current, setAndamento, rascunho);
      setRascunhoSalvo(rascunho);
      setEtapa(SUCESSO);
    } catch (e) {
      setFalha(`${messageOf(e)} Tente de novo: o envio continua de onde parou.`);
    } finally {
      setAndamento('');
      void listingsStore.refresh();
    }
  }

  function avancar() {
    const e = validar(etapa, dados, faltam);
    setErros(e);
    if (!Object.keys(e).length) setEtapa(etapa + 1);
  }

  function cancelar() {
    if (remessa.current.anuncio) avisar('O rascunho já enviado continua em "Meus imóveis".');
    recomecar();
    router.push('/tabs/inicio', 'back');
  }

  if (etapa === SUCESSO) {
    return (
      <IonPage className="mk">
        <IonContent className="mk-branco">
          <div className="flex flex-col items-center justify-center min-h-full px-6 text-center">
            <svg width="72" height="72" viewBox="0 0 72 72" fill="none" className="mb-4 stroke-brand" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <circle cx="36" cy="36" r="11" />
              <path d="M36 8v9M36 55v9M8 36h9M55 36h9M16.2 16.2l6.3 6.3M49.5 49.5l6.3 6.3M55.8 16.2l-6.3 6.3M22.5 49.5l-6.3 6.3" />
            </svg>
            <h2 className="text-[26px] font-bold text-ink mb-1">Sucesso!</h2>
            <p className="text-xs text-soft mb-6">{rascunhoSalvo ? 'Rascunho salvo com sucesso!' : 'Anúncio publicado com sucesso!'}</p>
            <button type="button" onClick={() => { recomecar(); router.push('/tabs/imoveis', 'root', 'replace'); }}
              className="w-full py-3 rounded-full bg-brand text-white text-xs font-bold shadow-md">Ver nos meus imóveis</button>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  const comuns = { dados, mudar, erros };
  const travado = etapa === 4 && faltam > 0;
  return (
    <IonPage className="mk">
      <div className="bg-brand pt-topo pb-3 px-4">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div>
            <h1 className="text-xs font-bold leading-tight text-white">{ETAPAS[etapa - 1]}</h1>
            <span className="text-[10px] text-ice">Novo Anúncio</span>
          </div>
          <span className="text-[11px] font-bold text-teal bg-white/10 px-2.5 py-0.5 rounded-full">Passo {etapa} de {ULTIMA}</span>
        </div>
        <div className="grid grid-cols-6 gap-1 mt-1.5" role="progressbar" aria-label="Progresso do anúncio" aria-valuemin={1} aria-valuemax={ULTIMA} aria-valuenow={etapa}>
          {ETAPAS.map((t, i) => <div key={t} className={`h-1 rounded-full transition-all duration-300 ${i < etapa ? 'bg-teal' : 'bg-white/20'}`} />)}
        </div>
      </div>
      <OfflineBanner show={!online} />

      <IonContent ref={conteudo} className="mk-branco">
        <fieldset disabled={enviando} className="min-w-0 m-0 border-0 px-4 pt-3 pb-8 space-y-2.5">
          {etapa === 1 && <PassoEndereco {...comuns} {...cep} carteira={items} onDuplicar={onDuplicar} />}
          {etapa === 2 && <PassoComodos {...comuns} />}
          {etapa === 3 && <PassoComodidades {...comuns} />}
          {etapa === 4 && (
            <PassoFotos slots={slots} fotos={fotos} extras={extras} video={video} ocupado={preparando || enviando} erro={erros.fotos}
              onFoto={onFoto} onExtras={onExtras} onVideo={onVideo}
              onTirarExtra={(id) => setExtras((x) => x.filter((m) => { if (m.id === id) soltar(m); return m.id !== id; }))}
              onTirarFoto={(slot) => setFotos((f) => { const { [slot]: fora, ...resto } = f; soltar(fora); return resto; })}
              onTirarVideo={() => { soltar(video); setVideo(null); avisar('Vídeo removido'); }} />
          )}
          {etapa === 5 && <PassoTexto {...comuns} />}
          {etapa === 6 && <PassoValores {...comuns} />}

          {falha && <div className="error-box text-xs" role="alert">{falha}</div>}
          {enviando && <p className="text-[11px] text-soft text-center" role="status">{andamento}</p>}

          <div className="pt-2 space-y-2">
            <div className="flex gap-2.5">
              {etapa > 1
                ? <button type="button" onClick={() => { setErros({}); setEtapa(etapa - 1); }} className="flex-1 h-10 rounded-full bg-ice text-ink text-xs font-bold">&lt;&lt; Voltar</button>
                : <button type="button" onClick={cancelar} className="flex-1 h-10 rounded-full bg-coral text-white text-xs font-bold">Cancelar</button>}
              {etapa < ULTIMA ? (
                <button type="button" disabled={travado || preparando} onClick={avancar}
                  className={`flex-[1.5] h-10 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 ${travado ? 'bg-gray-200 text-gray-500' : 'bg-brand text-white shadow-sm'}`}>
                  {travado ? <><Lock className="w-3.5 h-3.5" /> Faltam {faltam} foto{faltam > 1 ? 's' : ''}</> : 'Próximo >>'}
                </button>
              ) : (
                <button type="button" disabled={!online} onClick={() => concluir(false)}
                  className="flex-[1.5] h-10 rounded-full bg-brand text-white text-xs font-bold shadow-md disabled:opacity-60">
                  {enviando ? 'Enviando…' : 'Publicar Anúncio'}
                </button>
              )}
            </div>
            {etapa === ULTIMA && (
              <button type="button" disabled={!online} onClick={() => concluir(true)} className="w-full py-1.5 text-center text-[11px] font-semibold text-soft">
                Salvar como Rascunho
              </button>
            )}
          </div>
        </fieldset>
      </IonContent>
    </IonPage>
  );
}
