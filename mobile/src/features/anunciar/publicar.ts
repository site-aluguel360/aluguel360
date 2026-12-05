import { request, upload } from '../../api/client';
import { ApiError } from '../../api/errors';
import { listingsApi, mediaApi, propertiesApi } from '../../api/services';
import type { Listing, ListingInput, Media, Property, PropertyInput } from '../../api/types';
import { anuncioDaApi, imovelDaApi, type Anuncio } from './modelo';
import { vinculos } from './vinculos';

/** `nome` é o rótulo do slot ("Quarto 1"), gravado no campo `nome` da mídia. */
export interface Arquivo { id: string; blob: Blob; arquivo: string; nome: string; tipo: 'FOTO' | 'VIDEO' }

/**
 * O que já chegou ao servidor numa tentativa de publicação. Se algo falhar no meio, tocar em
 * "Concluir Anúncio" de novo continua daqui, sem criar imóvel, anúncio ou foto em duplicidade.
 */
export interface Remessa {
  imovel?: string;
  anuncio?: string;
  /** Ids que já existiam antes do POST do anúncio, para reconhecer o recém-criado. */
  antes?: string[];
  /** id local do arquivo → id da mídia no servidor. */
  midias: Record<string, string>;
  capa?: string;
  /** Últimos dados aceitos (ou enviados), para a nova tentativa mandar só o que mudou. */
  dadosImovel?: PropertyInput;
  dadosAnuncio?: ListingInput;
}

export const novaRemessa = (): Remessa => ({ midias: {} });

/** O POST recusa em alguns servidores o texto vazio que o PATCH aceita: na criação, omite. */
const semVazios = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '')) as T;

/**
 * Só os campos alterados. Reenviar um texto vazio que não mudou seria recusado (400) por um
 * servidor sem `allow_blank`; um campo que o dono acabou de apagar continua indo como ''.
 */
export function mudancas<T extends object>(agora: T, antes: T): Partial<T> | null {
  const d = Object.entries(agora).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(antes[k as keyof T]));
  return d.length ? (Object.fromEntries(d) as Partial<T>) : null;
}

const meusAnuncios = async (): Promise<Listing[]> => (await listingsApi.mine()).results;

/** POST /listings/ não devolve o id: ele é descoberto comparando a carteira antes e depois. */
async function garantirAnuncio(dados: ListingInput, r: Remessa): Promise<string> {
  const achar = async () => (await meusAnuncios())
    .find((l) => !r.antes!.includes(l.id) && l.titulo === r.dadosAnuncio?.titulo)?.id;

  let id = r.antes ? await achar() : undefined; // tentativa anterior pode ter criado
  if (!id) {
    r.antes = (await meusAnuncios()).map((l) => l.id);
    r.dadosAnuncio = dados;
    await request<ListingInput>('/listings/', { method: 'POST', body: semVazios({ ...dados, property: r.imovel }) });
    id = await achar();
  }
  if (!id) throw new ApiError(0, 'O anúncio foi criado, mas não conseguimos abri-lo agora. Tente concluir novamente.');
  return id;
}

export async function publicar(
  dados: Anuncio, arquivos: Arquivo[], r: Remessa, avisar: (texto: string) => void, rascunho = false,
): Promise<string> {
  avisar('Salvando imóvel…');
  const imovel: PropertyInput = imovelDaApi(dados);
  if (!r.imovel) {
    r.imovel = (await request<Property>('/properties/', { method: 'POST', body: semVazios(imovel) })).id;
  } else {
    const d = mudancas(imovel, r.dadosImovel!);
    if (d) await propertiesApi.update(r.imovel, d);
  }
  r.dadosImovel = imovel;

  avisar('Salvando anúncio…');
  const anuncio = anuncioDaApi(dados);
  r.anuncio ??= await garantirAnuncio(anuncio, r);
  const d = mudancas(anuncio, r.dadosAnuncio!);
  if (d) await listingsApi.update(r.anuncio, d);
  r.dadosAnuncio = anuncio;
  vinculos.guardar(r.anuncio, r.imovel);

  // Arquivo retirado depois de já ter sido enviado numa tentativa anterior.
  for (const [local, remoto] of Object.entries(r.midias)) {
    if (arquivos.some((a) => a.id === local)) continue;
    await mediaApi.remove(remoto);
    delete r.midias[local];
  }

  const pendentes = arquivos.filter((a) => !r.midias[a.id]);
  for (const [i, a] of pendentes.entries()) {
    const rotulo = `${i + 1} de ${pendentes.length} (${a.nome})`;
    avisar(`Enviando ${rotulo}…`);
    const form = new FormData();
    form.append('file', a.blob, a.arquivo);
    form.append('tipo', a.tipo);
    form.append('property', r.imovel);
    form.append('listing', r.anuncio);
    form.append('nome', a.nome);
    const media = await upload<Media>('/media/', form, (p) => avisar(`Enviando ${rotulo}… ${Math.round(p * 100)}%`));
    r.midias[a.id] = media.id;
  }

  // A primeira foto da lista é a capa.
  const primeira = arquivos.find((a) => a.tipo === 'FOTO');
  const capa = primeira && r.midias[primeira.id];
  if (capa && r.capa !== capa) {
    await mediaApi.setHighlight(capa);
    r.capa = capa;
  }

  if (!rascunho) {
    avisar('Publicando…');
    await listingsApi.publish(r.anuncio);
  }
  return r.anuncio;
}
