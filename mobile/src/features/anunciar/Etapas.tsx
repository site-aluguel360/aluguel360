import { Camera, Check, ChevronRight, Copy, Play, Sparkles, Trash2, Video } from 'lucide-react';
import { useRef, type ChangeEvent } from 'react';
import type { Listing } from '../../api/types';
import { formatBRL, maskCep, toNumber } from '../../domain/formatters';
import { FEATURES, GARANTIAS, ROOM_TYPES } from '../../domain/labels';
import { DESCRICAO_MINIMA, MAX_COMODOS, pacoteEstimado, slotsDeFoto, sugerirTitulo, TIPOS, type Anuncio, type Erros, type Slot } from './modelo';

export interface Props { dados: Anuncio; mudar: (parte: Partial<Anuncio>) => void; erros: Erros }
export interface Midia { id: string; blob: Blob; arquivo: string; url: string }

const entrada = 'mt-0.5 block w-full h-9 px-2.5 text-xs font-normal rounded-[8px] !border border-brand disabled:bg-gray-100 disabled:border-gray-200 disabled:text-gray-400';
const area = 'mt-1 block w-full p-2.5 text-xs font-normal rounded-[10px] !border border-brand text-ink leading-relaxed resize-none';
const rotulo = 'block text-[11px] font-semibold text-ink';
const pilula = (ativa: boolean) => `rounded-full text-[11px] font-semibold !border ${ativa ? 'bg-brand text-white border-brand' : 'bg-white text-ink border-brand/60'}`;
export const Erro = ({ msg }: { msg?: string }) => (msg ? <p className="mt-0.5 text-[10px] font-semibold text-coral" role="alert">{msg}</p> : null);

type CampoTexto = 'estado' | 'cidade' | 'bairro' | 'logradouro' | 'numero' | 'complemento' | 'referencia' | 'outrasTaxas';

function Texto({ k, titulo, dados, mudar, erros, placeholder, maxLength }: Props & { k: CampoTexto; titulo: string; placeholder?: string; maxLength?: number }) {
  return (
    <div>
      <label className={rotulo}>{titulo}
        <input className={entrada} value={dados[k]} placeholder={placeholder} maxLength={maxLength}
          onChange={(e) => mudar({ [k]: k === 'estado' ? e.target.value.toUpperCase() : e.target.value })} />
      </label>
      <Erro msg={erros[k as keyof Erros]} />
    </div>
  );
}

/* ── Passo 1: Tipo e Endereço ────────────────────────────────────────────── */

export function ChipsTipo({ dados, mudar }: Props) {
  return (
    <div role="group" aria-label="Tipo de imóvel">
      <span className={`${rotulo} mb-1`}>Tipo de imóvel</span>
      <div className="flex flex-wrap gap-1.5">
        {TIPOS.map((t) => (
          <button key={t.id} type="button" aria-pressed={dados.tipo === t.id} onClick={() => mudar({ tipo: t.id })}
            className={`h-8 px-3 ${pilula(dados.tipo === t.id)}`}>{t.rotulo}</button>
        ))}
      </div>
    </div>
  );
}

export interface PropsCep { onCep: (cep: string) => void; buscando: boolean; avisoCep: string }

/** O endereço é buscado sozinho assim que o CEP chega a 8 números. */
export function CamposEndereco({ dados, mudar, erros, onCep, buscando, avisoCep }: Props & PropsCep) {
  const campos = { dados, mudar, erros };
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        <div className="col-span-2">
          <label className={rotulo} htmlFor="an-cep">CEP</label>
          <div className="relative">
            <input id="an-cep" className={`${entrada} ${buscando ? 'pr-20' : ''}`} inputMode="numeric" autoComplete="postal-code" placeholder="00000-000"
              value={dados.cep} onChange={(e) => onCep(maskCep(e.target.value))} />
            {buscando && (
              <span role="status" className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-ice text-brand text-[10px] font-bold">Buscando…</span>
            )}
          </div>
          <Erro msg={erros.cep || avisoCep} />
        </div>
        <Texto {...campos} k="estado" titulo="UF" maxLength={2} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Texto {...campos} k="cidade" titulo="Cidade" />
        <Texto {...campos} k="bairro" titulo="Bairro" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div className="col-span-2"><Texto {...campos} k="logradouro" titulo="Logradouro" /></div>
        <Texto {...campos} k="numero" titulo="Número" maxLength={20} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Texto {...campos} k="complemento" titulo="Complemento" placeholder="Apto, Bloco..." />
        <Texto {...campos} k="referencia" titulo="Referência" placeholder="Opcional" />
      </div>
    </>
  );
}

export function PassoEndereco(p: Props & PropsCep & { carteira: Listing[]; onDuplicar: (id: string) => void }) {
  return (
    <>
      {p.carteira.length > 0 && (
        <div className="px-2.5 py-2 rounded-[12px] bg-ice/35 !border border-teal/40 flex items-center gap-2">
          <Copy className="w-3.5 h-3.5 text-brand shrink-0" />
          <select value="" aria-label="Duplicar dados de imóvel já cadastrado" onChange={(e) => e.target.value && p.onDuplicar(e.target.value)}
            className="w-full min-w-0 text-[11px] font-semibold text-brand truncate">
            <option value="" disabled>Duplicar dados de imóvel já cadastrado...</option>
            {p.carteira.map((l) => (
              <option key={l.id} value={l.id}>
                {(l.titulo?.trim() || 'Sem título').slice(0, 36)}{toNumber(l.aluguel) > 0 ? ` (${formatBRL(l.aluguel)}/mês)` : ''}
              </option>
            ))}
          </select>
        </div>
      )}
      <ChipsTipo {...p} />
      <CamposEndereco {...p} />
    </>
  );
}

/* ── Passo 2: Medidas e Cômodos ──────────────────────────────────────────── */

export function ListaComodos({ dados, mudar }: Pick<Props, 'dados' | 'mudar'>) {
  const bola = 'w-7 h-7 rounded-full font-bold text-sm flex items-center justify-center disabled:opacity-40';
  return (
    <div className="!border border-gray-200 rounded-[12px] overflow-hidden">
      {ROOM_TYPES.map((t) => {
        const q = dados.comodos[t.value];
        const por = (n: number) => mudar({ comodos: { ...dados.comodos, [t.value]: n } });
        return (
          <div key={t.value} className="flex items-center justify-between px-3 h-10 bg-white !border-b border-gray-100">
            <span className="text-xs font-medium text-ink">{t.label}</span>
            <div className="flex items-center gap-2.5">
              <button type="button" className={`${bola} bg-ice text-brand`} disabled={q === 0} onClick={() => por(q - 1)} aria-label={`Diminuir ${t.label}`}>-</button>
              <output className="w-4 text-center text-xs font-bold text-brand" aria-label={`${t.label}: ${q}`}>{q}</output>
              <button type="button" className={`${bola} bg-brand text-white`} disabled={q >= MAX_COMODOS} onClick={() => por(q + 1)} aria-label={`Aumentar ${t.label}`}>+</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function PassoComodos({ dados, mudar }: Props) {
  const total = slotsDeFoto(dados.comodos).length;
  return (
    <>
      <div className="flex items-end justify-between gap-3">
        <label className={`${rotulo} flex-1`}>Área total (m²)
          <input className={`${entrada} !font-bold text-brand`} inputMode="decimal" placeholder="Ex: 68" value={dados.area}
            onChange={(e) => mudar({ area: e.target.value })} />
        </label>
        <span className="inline-flex items-center gap-1 h-9 px-2.5 rounded-[8px] bg-ice/60 text-brand text-[10px] font-bold">
          <Camera className="w-3.5 h-3.5" /> {total} fotos exigidas
        </span>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] font-semibold text-ink">Quantidade de cômodos</span>
          <span className="text-[10px] text-soft">1 foto mínima por unidade</span>
        </div>
        <ListaComodos dados={dados} mudar={mudar} />
      </div>

      <div className="px-3 py-2 rounded-[10px] bg-canvas !border border-gray-200 text-[10px] text-soft leading-snug">
        Regra da plataforma: no Passo 4 você enviará <b className="text-brand">1 foto de capa</b> + <b className="text-brand">{total - 1} foto(s)</b> correspondentes aos cômodos acima.
      </div>
    </>
  );
}

/* ── Passo 3: Comodidades e Regras ───────────────────────────────────────── */

export function GradeComodidades({ dados, mudar }: Pick<Props, 'dados' | 'mudar'>) {
  return (
    <div role="group" aria-label="Comodidades do imóvel">
      <span className={`${rotulo} mb-1.5`}>Comodidades do imóvel</span>
      <div className="grid grid-cols-2 gap-1.5">
        {FEATURES.map((f) => {
          const ativa = !!dados.comodidades[f.value];
          return (
            <button key={f.value} type="button" aria-pressed={ativa}
              onClick={() => mudar({ comodidades: { ...dados.comodidades, [f.value]: !ativa } })}
              className={`h-9 px-2.5 rounded-[8px] text-[11px] font-semibold !border flex items-center justify-between gap-1 ${ativa ? 'bg-ice/60 border-brand text-brand' : 'bg-white border-gray-200 text-soft'}`}>
              <span className="truncate">{f.label}</span>
              {ativa && <Check className="w-3.5 h-3.5 shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PassoComodidades({ dados, mudar }: Props) {
  return (
    <>
      <GradeComodidades dados={dados} mudar={mudar} />
      <label className={rotulo}>Informações relevantes e regras
        <textarea rows={4} className={area} value={dados.extraInfo} onChange={(e) => mudar({ extraInfo: e.target.value })}
          placeholder="Informe regras de convivência, horário de silêncio, condições para pets, medidores individuais..." />
      </label>
    </>
  );
}

/* ── Passo 4: Fotos Obrigatórias e Vídeo ─────────────────────────────────── */

const IMAGENS = 'image/jpeg,image/png,image/webp,image/heic,image/heif';
const escolhidos = (e: ChangeEvent<HTMLInputElement>) => { const f = Array.from(e.target.files ?? []); e.target.value = ''; return f; };

export function PassoFotos({ slots, fotos, extras, video, ocupado, erro, onFoto, onTirarFoto, onVideo, onTirarVideo, onExtras, onTirarExtra }: {
  slots: Slot[]; fotos: Record<string, Midia>; extras: Midia[]; video: Midia | null; ocupado: boolean; erro?: string;
  onFoto: (slot: string, f: File) => void; onTirarFoto: (slot: string) => void;
  onVideo: (f: File) => void; onTirarVideo: () => void; onExtras: (f: File[]) => void; onTirarExtra: (id: string) => void;
}) {
  const uma = useRef<HTMLInputElement>(null);
  const varias = useRef<HTMLInputElement>(null);
  const filme = useRef<HTMLInputElement>(null);
  const alvo = useRef('');
  const feitas = slots.filter((s) => fotos[s.id]).length;

  return (
    <>
      <div className="flex items-center gap-1.5 px-3 py-2 rounded-[10px] bg-canvas !border border-gray-200">
        <span className={`w-2 h-2 rounded-full ${feitas === slots.length ? 'bg-teal' : 'bg-coral'}`} />
        <span className="text-[11px] font-bold text-ink">{feitas} de {slots.length} fotos obrigatórias</span>
      </div>

      <input ref={uma} type="file" hidden accept={IMAGENS} data-papel="slot" onChange={(e) => { const [f] = escolhidos(e); if (f) onFoto(alvo.current, f); }} />
      <div className="space-y-1.5">
        {slots.map((s) => {
          const m = fotos[s.id];
          return (
            <div key={s.id} className={`min-h-12 px-2.5 rounded-[10px] flex items-center justify-between gap-2 !border ${m ? 'bg-white border-teal' : 'bg-canvas/70 !border-dashed border-teal/80'}`}>
              <button type="button" disabled={ocupado} data-slot={s.id} className="flex flex-1 items-center gap-2.5 min-w-0 py-1.5 text-left"
                onClick={() => { alvo.current = s.id; uma.current?.click(); }}>
                {m ? (
                  <span className="relative w-8 h-8 rounded-[6px] overflow-hidden shrink-0">
                    <img src={m.url} alt="" className="w-full h-full object-cover" />
                    <span className="absolute bottom-0 right-0 bg-teal text-brand rounded-tl p-0.5"><Check className="w-2.5 h-2.5 stroke-[3]" /></span>
                  </span>
                ) : <span className="w-8 h-8 rounded-full bg-ice/65 text-brand flex items-center justify-center shrink-0"><Camera className="w-4 h-4" /></span>}
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-ink truncate">{s.rotulo}</span>
                  <span className="block text-[10px] text-soft truncate">{m ? 'Foto anexada • toque para trocar' : 'Obrigatória • toque para selecionar'}</span>
                </span>
                {!m && <span className="px-2 py-0.5 rounded-full bg-ice text-brand text-[10px] font-bold shrink-0">+ Foto</span>}
              </button>
              {m && (
                <button type="button" disabled={ocupado} onClick={() => onTirarFoto(s.id)} aria-label={`Remover ${s.rotulo}`} className="p-2 rounded-full text-coral shrink-0">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>
      <Erro msg={erro} />

      <div className="pt-1.5 !border-t border-gray-100 space-y-2">
        <div className={`w-full p-2.5 rounded-[12px] !border flex items-center gap-2 ${video ? 'bg-brand border-brand text-white' : 'bg-ice/35 border-teal text-brand'}`}>
          <button type="button" disabled={ocupado} onClick={() => filme.current?.click()} className="flex flex-1 items-center gap-2.5 min-w-0 text-left">
            {video ? (
              <span className="relative w-14 h-14 rounded-[10px] overflow-hidden shrink-0 bg-ink">
                {/* #t=0.1 faz o aparelho desenhar o primeiro quadro como miniatura. */}
                <video src={`${video.url}#t=0.1`} muted playsInline preload="auto" aria-label="Miniatura do vídeo" className="w-full h-full object-cover pointer-events-none" />
                <span className="absolute inset-0 flex items-center justify-center"><Play className="w-4 h-4 fill-white text-white drop-shadow" /></span>
              </span>
            ) : <span className="w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 bg-brand text-white"><Video className="w-4 h-4" /></span>}
            <span className="min-w-0">
              <span className="flex items-center gap-1.5">
                <span className="text-xs font-bold truncate">{video ? 'Vídeo Tour Anexado ✓' : 'Adicionar Vídeo Tour'}</span>
                <span className={`px-1.5 rounded-full text-[9px] font-bold shrink-0 ${video ? 'bg-teal text-brand' : 'bg-brand text-teal'}`}>Recomendado</span>
              </span>
              <span className={`block text-[10px] truncate ${video ? 'text-ice' : 'text-soft'}`}>{video ? 'Toque para trocar' : 'Anúncios com vídeo recebem até 2x mais contatos'}</span>
            </span>
          </button>
          {video
            ? <button type="button" disabled={ocupado} onClick={onTirarVideo} aria-label="Remover vídeo" className="p-2 rounded-full text-white shrink-0"><Trash2 className="w-4 h-4" /></button>
            : <ChevronRight className="w-4 h-4 shrink-0 text-teal" />}
        </div>
        <input ref={filme} type="file" hidden accept="video/mp4,video/quicktime" onChange={(e) => { const [f] = escolhidos(e); if (f) onVideo(f); }} />

        {extras.length > 0 && (
          <ul className="grid grid-cols-4 gap-2 m-0 p-0 list-none" aria-label="Fotos opcionais adicionadas">
            {extras.map((m, i) => (
              <li key={m.id} className="relative aspect-square rounded-[10px] overflow-hidden !border border-teal bg-canvas">
                <img src={m.url} alt={`Foto opcional ${i + 1}`} className="w-full h-full object-cover" />
                <button type="button" disabled={ocupado} onClick={() => onTirarExtra(m.id)} aria-label={`Remover foto opcional ${i + 1}`}
                  className="absolute top-0.5 right-0.5 w-7 h-7 rounded-full bg-white text-coral flex items-center justify-center shadow">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <button type="button" disabled={ocupado} onClick={() => varias.current?.click()}
          className="w-full h-9 px-3 rounded-[8px] !border !border-dashed border-gray-300 bg-white flex items-center justify-center gap-1.5 text-[11px] font-medium text-soft">
          <Camera className="w-3.5 h-3.5" /> + Adicionar mais fotos opcionais{extras.length ? ` (${extras.length})` : ''}
        </button>
        <input ref={varias} type="file" hidden multiple accept={IMAGENS} onChange={(e) => { const f = escolhidos(e); if (f.length) onExtras(f); }} />
      </div>
    </>
  );
}

/* ── Passo 5: Título e Descrição ─────────────────────────────────────────── */

export function PassoTexto({ dados, mudar, erros }: Props) {
  const tamanho = dados.descricao.trim().length;
  return (
    <>
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className={rotulo} htmlFor="an-titulo">Título do anúncio</label>
          <button type="button" onClick={() => mudar({ titulo: sugerirTitulo(dados) })}
            className="text-[10px] font-bold text-brand bg-ice/70 px-2 py-1 rounded-full flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Sugerir título
          </button>
        </div>
        <input id="an-titulo" maxLength={300} className={entrada} value={dados.titulo} onChange={(e) => mudar({ titulo: e.target.value })}
          placeholder={`Ex: ${sugerirTitulo(dados)}`} />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <label className={rotulo} htmlFor="an-descricao">Descrição detalhada *</label>
          <span className={`text-[10px] font-semibold ${tamanho >= DESCRICAO_MINIMA ? 'text-brand' : 'text-soft'}`}>{tamanho}/{DESCRICAO_MINIMA} caracteres mínimos</span>
        </div>
        <textarea id="an-descricao" rows={6} maxLength={5000} required aria-invalid={!!erros.descricao} className={area} value={dados.descricao} onChange={(e) => mudar({ descricao: e.target.value })}
          placeholder="Descreva os diferenciais do imóvel, iluminação, proximidade de comércios, transporte..." />
        <Erro msg={erros.descricao} />
      </div>
    </>
  );
}

/* ── Passo 6: Valores e Garantia ─────────────────────────────────────────── */

function Valor({ id, titulo, valor, onValor, marca, marcada, onMarca, travado, erro, forte }: {
  id: string; titulo: string; valor: string; onValor: (v: string) => void; marca: string; marcada: boolean; onMarca: (v: boolean) => void;
  travado?: boolean; erro?: string; forte?: boolean;
}) {
  return (
    <div>
      <label className={rotulo} htmlFor={id}>{titulo}</label>
      <div className="flex items-center gap-2.5">
        <input id={id} inputMode="decimal" disabled={travado} value={travado ? '' : valor} placeholder={travado ? 'Incluso no aluguel' : '0,00'}
          onChange={(e) => onValor(e.target.value)} className={`${entrada} flex-1 min-w-0 ${forte ? '!text-sm !font-bold text-brand' : ''}`} />
        <label className="mt-0.5 flex items-center gap-1.5 h-9 px-2.5 rounded-[8px] !border border-gray-200 bg-canvas/60 text-[11px] font-semibold text-ink shrink-0">
          <input type="checkbox" checked={marcada} onChange={(e) => onMarca(e.target.checked)} className="accent-brand w-3.5 h-3.5" />
          {marca}
        </label>
      </div>
      <Erro msg={erro} />
    </div>
  );
}

export function CamposValores({ dados, mudar, erros }: Props) {
  return (
    <>
      <Valor id="an-aluguel" titulo="Aluguel mensal (R$)" forte valor={dados.aluguel} onValor={(v) => mudar({ aluguel: v })} erro={erros.aluguel}
        marca="Negociável" marcada={dados.negociavel} onMarca={(v) => mudar({ negociavel: v })} />
      <Valor id="an-condominio" titulo="Condomínio (R$)" valor={dados.condominio} onValor={(v) => mudar({ condominio: v })}
        marca="Incluso" marcada={dados.condominioIncluso} travado={dados.condominioIncluso} onMarca={(v) => mudar({ condominioIncluso: v })} />
      <Valor id="an-iptu" titulo="IPTU mensal (R$)" valor={dados.iptu} onValor={(v) => mudar({ iptu: v })}
        marca="Incluso" marcada={dados.iptuIncluso} travado={dados.iptuIncluso} onMarca={(v) => mudar({ iptuIncluso: v })} />
      <Texto dados={dados} mudar={mudar} erros={erros} k="outrasTaxas" titulo="Outras taxas" placeholder="Ex: Seguro incêndio, taxa de lixo..." />
      <div role="group" aria-label="Garantia locatícia">
        <span className={`${rotulo} mb-1`}>Garantia locatícia</span>
        <div className="grid grid-cols-2 gap-1.5">
          {GARANTIAS.map((g) => (
            <button key={g.value} type="button" aria-pressed={dados.garantia === g.value} onClick={() => mudar({ garantia: g.value })}
              className={`h-9 px-2.5 ${pilula(dados.garantia === g.value)}`}>{g.label}</button>
          ))}
        </div>
      </div>
    </>
  );
}

export function PassoValores(p: Props) {
  return (
    <>
      <CamposValores {...p} />
      <div className="px-3 py-2 rounded-[10px] bg-ice/40 !border border-teal/40 flex items-center justify-between">
        <span className="text-[11px] font-semibold text-brand">Pacote mensal estimado:</span>
        <span className="text-sm font-bold text-brand">{formatBRL(pacoteEstimado(p.dados))}/mês</span>
      </div>
    </>
  );
}
