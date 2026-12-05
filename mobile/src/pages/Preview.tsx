import { IonSpinner, useIonRouter } from '@ionic/react';
import { alertCircleOutline } from 'ionicons/icons';
import { Mail, MapPin, MessageSquare, Phone, Video } from 'lucide-react';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { EmptyState } from '../components/States';
import { formatBRL, toNumber } from '../domain/formatters';
import { enderecoDe, pacoteMensal } from '../domain/imovel';
import { GARANTIAS, labelOf } from '../domain/labels';
import { titleOf } from '../domain/media';
import { listingsStore, useListings } from '../state/listingsStore';
import { cartao, Tela, useAviso } from '../ui/mk';

const CANAIS = [
  { chave: 'canal_whatsapp', texto: 'Contato via WhatsApp', Icone: Phone, cor: 'bg-wa', aviso: 'Simulação: abre o WhatsApp do proprietário' },
  { chave: 'canal_chat', texto: 'Contato pelo chat interno', Icone: MessageSquare, cor: 'bg-brand', aviso: 'Simulação: inicia o chat interno' },
  { chave: 'canal_email', texto: 'Enviar e-mail', Icone: Mail, cor: 'bg-brandhover', aviso: 'Simulação: envia proposta por e-mail' },
] as const;

/** "Visão do Inquilino" do mockup: como o anúncio aparece para quem procura. */
export default function Preview() {
  const { id } = useParams<{ id: string }>();
  const router = useIonRouter();
  const avisar = useAviso();
  const { items, status } = useListings();
  useEffect(() => { void listingsStore.ensureLoaded(); }, []);
  const l = items.find((x) => x.id === id);

  const topo = (
    <div className="bg-brand pt-topo pb-3.5 px-4 flex items-center justify-between">
      <button type="button" onClick={() => (router.canGoBack() ? router.goBack() : router.push('/tabs/inicio', 'root', 'replace'))}
        className="px-3 py-1.5 rounded-full bg-ice text-ink text-xs font-bold">&lt;&lt; Voltar ao Painel</button>
      <span className="px-2.5 py-0.5 rounded-full bg-teal text-brand text-[10px] font-bold">Visão do Inquilino</span>
    </div>
  );

  if (!l) {
    return (
      <Tela topo={topo}>
        {status === 'loading' || status === 'idle' ? <div className="state"><IonSpinner aria-label="Carregando" /></div>
          : <EmptyState icon={alertCircleOutline} title="Este anúncio não está mais disponível" />}
      </Tela>
    );
  }

  const fotos = l.medias.filter((m) => m.tipo === 'FOTO');
  const capa = fotos.find((m) => m.is_highlight) ?? fotos[0];
  const valor = (v: string | null, incluso: boolean) => (incluso ? 'Incluso' : toNumber(v) > 0 ? formatBRL(v) : 'Não informado');
  const linhas: [string, string][] = [
    ['Garantia', labelOf(GARANTIAS, l.garantia)],
    ['Condomínio', valor(l.condominio_valor, l.condominio_incluido)],
    ['IPTU', valor(l.iptu_valor, l.iptu_incluido)],
  ];
  if (l.outras_taxas) linhas.push(['Outras taxas', l.outras_taxas]);

  return (
    <Tela topo={topo} corpo="pb-8 space-y-3">
      <div className="relative h-52 w-full bg-brand">
        {capa && <img src={capa.url_optimized ?? capa.thumbnail_url ?? ''} alt={titleOf(l)} className="w-full h-full object-cover" />}
        {l.medias.some((m) => m.tipo === 'VIDEO') && (
          <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-brand/90 text-white text-[10px] font-bold flex items-center gap-1">
            <Video className="w-3 h-3 text-teal" /> Vídeo Tour Disponível
          </span>
        )}
      </div>
      <div className="px-4 space-y-3">
        <div className={`${cartao} p-4 space-y-2`}>
          <h2 className="text-base font-bold text-ink leading-snug">{titleOf(l)}</h2>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-bold text-brand">{formatBRL(l.aluguel)}</span><span className="text-xs text-soft">/mês</span>
          </div>
          {l.descricao && <p className="text-xs text-soft leading-relaxed whitespace-pre-wrap">{l.descricao}</p>}
          <div className="flex items-center gap-1.5 text-[11px] text-ink pt-1">
            <MapPin className="w-3.5 h-3.5 text-brand shrink-0" /><span>{enderecoDe(l)}</span>
          </div>
          <div className="pt-2 space-y-2">
            {CANAIS.filter((c) => l.property_features?.[c.chave] !== false).map(({ chave, texto, Icone, cor, aviso }) => (
              <button key={chave} type="button" onClick={() => avisar(aviso)}
                className={`w-full py-2.5 rounded-full text-white text-xs font-bold flex items-center justify-center gap-2 ${cor}`}>
                <Icone className="w-4 h-4" /> {texto}
              </button>
            ))}
          </div>
        </div>
        <div className={`${cartao} p-4 space-y-2`}>
          <h3 className="text-xs font-bold text-ink">Despesas adicionais sobre o imóvel</h3>
          <div className="text-xs">
            {linhas.map(([k, v]) => (
              <div key={k} className="py-1.5 flex justify-between gap-3 !border-b border-gray-100">
                <span className="text-soft">{k}</span><span className="font-semibold text-ink text-right whitespace-pre-line">{v}</span>
              </div>
            ))}
            <div className="pt-2 flex justify-between font-bold text-brand"><span>Total mensal estimado</span><span>{formatBRL(pacoteMensal(l))}</span></div>
          </div>
        </div>
      </div>
    </Tela>
  );
}
