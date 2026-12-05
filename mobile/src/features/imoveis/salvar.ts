import type { Features, Listing, ListingInput, PropertyInput } from '../../api/types';
import { anuncioDaApi, DESCRICAO_MINIMA, doListing, imovelDaApi, validar, type Anuncio, type Erros } from '../anunciar/modelo';
import { mudancas } from '../anunciar/publicar';

/** As abas da edição. Cada uma salva só os próprios campos; "Mídias" age na hora. */
export type Secao = 'listing' | 'property' | 'address' | 'media' | 'features';

export const CAMPOS: Record<Secao, (keyof Anuncio)[]> = {
  listing: ['titulo', 'descricao', 'aluguel', 'negociavel', 'condominio', 'condominioIncluso', 'iptu', 'iptuIncluso', 'outrasTaxas', 'garantia'],
  property: ['tipo', 'area', 'comodos'],
  address: ['cep', 'estado', 'cidade', 'bairro', 'logradouro', 'numero', 'complemento', 'referencia'],
  media: [],
  features: ['comodidades', 'extraInfo'],
};

export const camposDaSecao = (f: Anuncio, secao: Secao) => Object.fromEntries(CAMPOS[secao].map((k) => [k, f[k]])) as Partial<Anuncio>;

/** O anúncio salvo com apenas os campos da aba substituídos pelo que foi digitado. */
export const daSecao = (l: Listing, f: Anuncio, secao: Secao): Anuncio => ({ ...doListing(l), ...camposDaSecao(f, secao) });

/** O que mudou na edição, separado por endpoint: PATCH /properties/ e PATCH /listings/. */
export function alteracoes(l: Listing, f: Anuncio): { imovel: PropertyInput | null; anuncio: ListingInput | null } {
  const inicial = doListing(l);
  const imovel = mudancas(imovelDaApi(f), imovelDaApi(inicial)) as PropertyInput | null;
  if (imovel?.features) {
    // `features` é substituído inteiro: preserva as chaves que esta tela não edita.
    const features: Features = { ...l.property_features, ...imovel.features };
    if (f.tipo !== inicial.tipo) features.condominio = f.tipo === 'condominio';
    imovel.features = features;
  }
  return { imovel, anuncio: mudancas(anuncioDaApi(f), anuncioDaApi(inicial)) };
}

export const temAlteracao = (l: Listing, f: Anuncio) => {
  const d = alteracoes(l, f);
  return !!(d.imovel || d.anuncio);
};

export type ErrosEdicao = Erros & { titulo?: string };

/**
 * Confere só a aba que está sendo salva, para um anúncio antigo incompleto ainda poder, por
 * exemplo, mudar de preço.
 */
export function problemas(l: Listing, f: Anuncio, secao: Secao): ErrosEdicao | null {
  const inicial = doListing(l);
  const erros: ErrosEdicao = {};
  if (secao === 'listing') {
    if (!f.titulo.trim()) erros.titulo = 'Informe o título.';
    if (f.descricao !== inicial.descricao && f.descricao.trim().length < DESCRICAO_MINIMA) {
      erros.descricao = `Descreva o imóvel com pelo menos ${DESCRICAO_MINIMA} caracteres.`;
    }
    Object.assign(erros, validar(6, f, 0));
  }
  if (secao === 'address') {
    for (const [k, msg] of Object.entries(validar(1, f, 0))) {
      if (f[k as keyof Anuncio] !== inicial[k as keyof Anuncio]) erros[k as keyof Erros] = msg;
    }
  }
  return Object.keys(erros).length ? erros : null;
}
