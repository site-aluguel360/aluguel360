import { GARANTIAS } from '../../domain/labels';
import { Erro } from '../anunciar/Etapas';
import { DESCRICAO_MINIMA, type Anuncio } from '../anunciar/modelo';
import type { ErrosEdicao } from './salvar';

const rotulo = 'block text-[11px] font-semibold text-ink';
const entrada = 'mt-0.5 block w-full h-9 px-2.5 text-xs rounded-[8px] !border border-brand';

/** Aba "Anúncio" do mockup: campos de /listings/{id}/. */
export function AbaAnuncio({ f, mudar, erros }: { f: Anuncio; mudar: (p: Partial<Anuncio>) => void; erros: ErrosEdicao }) {
  /** Valor em 3 colunas e a marca ("Negociável"/"Incluso") em 2, como no mockup. */
  const linha = (id: string, titulo: string, valor: string, onValor: (v: string) => void,
    marca: string, marcada: boolean, onMarca: (v: boolean) => void, travado: boolean, forte = false) => (
    <div className="grid grid-cols-5 gap-2 items-end">
      <label className={`${rotulo} col-span-3`}>{titulo}
        <input id={id} inputMode="decimal" disabled={travado} value={travado ? '' : valor} placeholder={travado ? 'Incluso no aluguel' : '0,00'}
          onChange={(e) => onValor(e.target.value)}
          className={`${entrada} ${forte ? 'font-bold text-brand' : 'font-normal'} disabled:bg-gray-100 disabled:border-gray-200 disabled:text-gray-400`} />
      </label>
      <label className={`col-span-2 h-9 px-2.5 rounded-[8px] !border border-brand/40 flex items-center gap-1.5 ${forte ? 'bg-canvas' : 'bg-ice/35'}`}>
        <input type="checkbox" checked={marcada} onChange={(e) => onMarca(e.target.checked)} className="w-3.5 h-3.5 accent-brand" />
        <span className={`text-[11px] font-semibold ${forte ? 'text-ink' : 'text-brand'}`}>{marca}</span>
      </label>
    </div>
  );

  return (
    <>
      <div>
        <label className={rotulo}>Título do anúncio
          <input maxLength={300} value={f.titulo} onChange={(e) => mudar({ titulo: e.target.value })} className={`${entrada} font-semibold text-ink`} />
        </label>
        <Erro msg={erros.titulo} />
      </div>
      <div>
        <label className={rotulo}>Descrição
          <textarea rows={4} maxLength={5000} value={f.descricao} onChange={(e) => mudar({ descricao: e.target.value })}
            className="mt-0.5 block w-full p-2 text-xs font-normal rounded-[8px] !border border-brand leading-relaxed resize-none" />
        </label>
        <p className="text-[10px] text-soft text-right">{f.descricao.trim().length}/{DESCRICAO_MINIMA} caracteres mínimos</p>
        <Erro msg={erros.descricao} />
      </div>

      {linha('ed-aluguel', 'Aluguel mensal (R$)', f.aluguel, (v) => mudar({ aluguel: v }), 'Negociável', f.negociavel, (v) => mudar({ negociavel: v }), false, true)}
      <Erro msg={erros.aluguel} />
      {linha('ed-condominio', 'Condomínio (R$)', f.condominio, (v) => mudar({ condominio: v }), 'Incluso', f.condominioIncluso, (v) => mudar({ condominioIncluso: v }), f.condominioIncluso)}
      {linha('ed-iptu', 'IPTU mensal (R$)', f.iptu, (v) => mudar({ iptu: v }), 'Incluso', f.iptuIncluso, (v) => mudar({ iptuIncluso: v }), f.iptuIncluso)}

      <label className={rotulo}>Outras taxas
        <input value={f.outrasTaxas} onChange={(e) => mudar({ outrasTaxas: e.target.value })} className={`${entrada} font-normal`} />
      </label>

      <div role="group" aria-label="Garantia exigida">
        <span className={`${rotulo} mb-1`}>Garantia exigida</span>
        <div className="grid grid-cols-2 gap-1.5">
          {GARANTIAS.map((g) => (
            <button key={g.value} type="button" aria-pressed={f.garantia === g.value} onClick={() => mudar({ garantia: g.value })}
              className={`h-8 px-2.5 rounded-[8px] text-[11px] font-semibold !border ${f.garantia === g.value ? 'bg-brand text-white border-brand' : 'bg-white text-soft border-gray-200'}`}>
              {g.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
