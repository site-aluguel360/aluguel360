import { describe, expect, it } from 'vitest';
import type { Listing, Property } from '../../api/types';
import { doListing } from '../anunciar/modelo';
import { correspondente } from './imovelDoAnuncio';
import { alteracoes, daSecao, problemas } from './salvar';

const endereco = {
  cep: '64800000', logradouro: 'Rua A', numero: '10', bairro: 'Centro', cidade: 'Floriano', estado: 'PI',
  complemento: '', referencia: '', tipo: 'APARTAMENTO' as const, area_m2: 54,
};
const anuncio = {
  id: 'l1', titulo: 'Apartamento no Centro', descricao: 'Curta', extra_info: '', aluguel: '1900.00', negociavel: false,
  condominio_valor: '130.00', condominio_incluido: false, iptu_valor: null, iptu_incluido: true, outras_taxas: '', garantia: 'CAUCAO',
  property_address: endereco, property_rooms: [{ tipo: 'quartos', quantidade: 1 }], property_features: { pets: true, canal_email: false },
} as unknown as Listing;

const imovel = (id: string, extra: Partial<Property> = {}) =>
  ({ id, ...endereco, rooms: [{ id: 'r', tipo: 'quartos', quantidade: 1 }], features: { canal_email: false, pets: true }, ...extra }) as unknown as Property;

describe('identificar o imóvel do anúncio', () => {
  it('aceita só a correspondência exata e única', () => {
    expect(correspondente(anuncio, [imovel('a'), imovel('b', { numero: '11' })])).toBe('a');
    expect(correspondente(anuncio, [imovel('a'), imovel('b')])).toBeNull();
    expect(correspondente(anuncio, [imovel('b', { complemento: 'Apt 2' })])).toBeNull();
  });
});

describe('o que a edição envia', () => {
  it('sem mudança, nada é enviado', () => {
    expect(alteracoes(anuncio, doListing(anuncio))).toEqual({ imovel: null, anuncio: null });
  });
  it('preço vai só para o anúncio', () => {
    expect(alteracoes(anuncio, { ...doListing(anuncio), aluguel: '2.000' })).toEqual({ imovel: null, anuncio: { aluguel: '2000.00' } });
  });
  it('comodidade vai para o imóvel sem apagar chaves que a tela não mostra', () => {
    const f = doListing(anuncio);
    const d = alteracoes(anuncio, { ...f, comodidades: { ...f.comodidades, wifi: true } });
    expect(d.anuncio).toBeNull();
    expect(d.imovel?.features).toMatchObject({ pets: true, wifi: true, canal_email: false });
  });
  it('cômodos vão completos', () => {
    const f = doListing(anuncio);
    const d = alteracoes(anuncio, { ...f, comodos: { ...f.comodos, banheiros: 2 } });
    expect(d.imovel).toEqual({ rooms: [{ tipo: 'quartos', quantidade: 1 }, { tipo: 'banheiros', quantidade: 2 }] });
  });
});

describe('validação da edição', () => {
  it('descrição antiga curta não impede mudar o preço', () => {
    expect(problemas(anuncio, { ...doListing(anuncio), aluguel: '2.000' }, 'listing')).toBeNull();
  });
  it('mas, ao editar a descrição, o mínimo vale', () => {
    expect(problemas(anuncio, { ...doListing(anuncio), descricao: 'Ainda curta' }, 'listing')?.descricao).toBeDefined();
  });
  it('apagar o número é apontado na aba de endereço', () => {
    expect(problemas(anuncio, { ...doListing(anuncio), numero: '' }, 'address')?.numero).toBeDefined();
  });
});

describe('cada aba salva só os próprios campos', () => {
  const f = { ...doListing(anuncio), aluguel: '2.000', numero: '99', extraInfo: 'Sem fumantes' };
  it('anúncio não leva o endereço junto', () => {
    expect(alteracoes(anuncio, daSecao(anuncio, f, 'listing'))).toEqual({ imovel: null, anuncio: { aluguel: '2000.00' } });
  });
  it('endereço não leva o preço junto', () => {
    expect(alteracoes(anuncio, daSecao(anuncio, f, 'address'))).toEqual({ imovel: { numero: '99' }, anuncio: null });
  });
  it('comodidades levam as regras', () => {
    expect(alteracoes(anuncio, daSecao(anuncio, f, 'features'))).toEqual({ imovel: null, anuncio: { extra_info: 'Sem fumantes' } });
  });
});
