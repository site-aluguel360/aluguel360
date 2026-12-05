import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Listing } from '../../api/types';
import { anuncioDaApi, duplicar, imovelDaApi, novoAnuncio, pacoteEstimado, slotsDeFoto, sugerirTitulo, validar, type Anuncio } from './modelo';
import type { Arquivo } from './publicar';

const preenchido = (): Anuncio => ({
  ...novoAnuncio(), cep: '64800-000', estado: 'PI', cidade: 'Floriano', bairro: 'Centro', logradouro: 'Av. Eurípedes de Aguiar', numero: '520',
  area: '68', comodidades: { area_servico: true, pets: true }, aluguel: '1.950', condominioIncluso: false, condominio: '240',
  descricao: 'Apartamento iluminado e ventilado no coração do Centro, com sala ampla, cozinha planejada e uma vaga coberta.',
});

describe('fotos obrigatórias', () => {
  it('capa + 1 por unidade de cômodo', () => {
    expect(slotsDeFoto(novoAnuncio().comodos).map((s) => s.rotulo)).toEqual(
      ['Foto de Capa (Destaque)', 'Quarto 1', 'Quarto 2', 'Banheiro 1', 'Sala 1', 'Vaga de Garagem 1']);
  });
});

describe('o que vai para a API', () => {
  it('imóvel com área, cômodos e comodidades', () => {
    const p = imovelDaApi({ ...preenchido(), tipo: 'condominio' });
    expect(p).toMatchObject({ tipo: 'CASA', cep: '64800000', area_m2: 68 });
    expect(p.features).toMatchObject({ pets: true, wifi: false, condominio: true });
    expect(p.rooms).toContainEqual({ tipo: 'quartos', quantidade: 2 });
    expect(p.rooms?.some((r) => r.quantidade === 0)).toBe(false);
  });
  it('anúncio: valor incluso vai nulo e título em branco é sugerido', () => {
    expect(anuncioDaApi(preenchido())).toMatchObject({
      titulo: 'Apartamento 2 Quartos – Centro', aluguel: '1950.00', condominio_valor: '240.00', iptu_incluido: true, iptu_valor: null,
    });
    expect(pacoteEstimado(preenchido())).toBe(2190);
  });
});

describe('validação', () => {
  it('área de serviço vem marcada por padrão', () => {
    expect(novoAnuncio().comodidades).toEqual({ area_servico: true });
  });
  it('descrição é obrigatória, com 100 caracteres', () => {
    expect(validar(5, { ...preenchido(), descricao: 'a'.repeat(99) + '   ' }, 0).descricao).toBeDefined();
    expect(validar(5, { ...preenchido(), descricao: 'a'.repeat(100) }, 0)).toEqual({});
  });
  it('endereço, fotos e aluguel', () => {
    for (const n of [1, 4, 5, 6]) expect(validar(n, preenchido(), 0)).toEqual({});
    expect(Object.keys(validar(1, novoAnuncio(), 0))).toHaveLength(6);
    expect(validar(4, preenchido(), 2).fotos).toBeDefined();
    expect(validar(6, novoAnuncio(), 0).aluguel).toBeDefined();
  });
});

describe('duplicar imóvel', () => {
  it('copia endereço, cômodos e valores, sem o complemento', () => {
    const a = { ...preenchido(), complemento: 'Apt 302' };
    const l = {
      ...anuncioDaApi(a), property_features: imovelDaApi(a).features, property_rooms: imovelDaApi(a).rooms,
      property_address: imovelDaApi(a),
    } as unknown as Listing;
    expect(duplicar(novoAnuncio(), l)).toMatchObject({
      cep: '64800-000', logradouro: a.logradouro, complemento: '', aluguel: '1.950', condominio: '240',
      comodos: a.comodos, titulo: `${sugerirTitulo(a)} (Unidade 02)`,
    });
  });
});

describe('envio', () => {
  const chamadas: string[] = [];
  let anuncios: { id: string; titulo: string }[] = [];
  let falhar = false;

  beforeEach(() => {
    chamadas.length = 0; anuncios = []; falhar = false;
    vi.resetModules();
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
    vi.doMock('../../api/client', () => ({
      request: async (path: string, o: { method?: string; body?: { titulo?: string } } = {}) => {
        chamadas.push(`${o.method ?? 'GET'} ${path}`);
        if (path.startsWith('/listings/mine/')) return { results: anuncios, next: null };
        if (path === '/properties/') return { id: 'imovel' };
        if (path === '/listings/') anuncios = [{ id: 'anuncio', titulo: o.body!.titulo! }];
        return {};
      },
      upload: async (_: string, form: FormData) => {
        if (falhar) throw new Error('sem rede');
        chamadas.push(`UPLOAD ${String(form.get('nome'))}`);
        return { id: `m${chamadas.length}` };
      },
    }));
  });

  const foto: Arquivo = { id: 'f1', blob: new Blob(['x']), arquivo: 'a.jpg', nome: 'Capa', tipo: 'FOTO' };
  const escritas = () => chamadas.filter((c) => !c.startsWith('GET'));

  it('publica: imóvel, anúncio, capa e publish', async () => {
    const { publicar, novaRemessa } = await import('./publicar');
    await publicar(preenchido(), [foto], novaRemessa(), () => {});
    expect(escritas()).toEqual(['POST /properties/', 'POST /listings/', 'UPLOAD Capa',
      expect.stringMatching(/set_highlight/), 'POST /listings/anuncio/publish/']);
  });
  it('rascunho não publica', async () => {
    const { publicar, novaRemessa } = await import('./publicar');
    await publicar(preenchido(), [foto], novaRemessa(), () => {}, true);
    expect(chamadas.some((c) => c.includes('publish'))).toBe(false);
  });
  it('nova tentativa não duplica e só atualiza o que mudou', async () => {
    const { publicar, novaRemessa } = await import('./publicar');
    const r = novaRemessa();
    falhar = true;
    await expect(publicar(preenchido(), [foto], r, () => {})).rejects.toThrow('sem rede');
    falhar = false;
    await publicar({ ...preenchido(), aluguel: '2.000' }, [foto], r, () => {});
    expect(chamadas.filter((c) => c === 'POST /properties/' || c === 'POST /listings/')).toHaveLength(2);
    expect(chamadas.filter((c) => c.startsWith('PATCH'))).toEqual(['PATCH /listings/anuncio/']);
  });
});
