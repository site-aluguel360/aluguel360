import { describe, expect, it } from 'vitest';
import { firstPendingStep, missingForPublish } from './completeness';
import { decimalToInput, formatBRL, maskCep, maskPhone, parseBRL, shortAddress } from './formatters';
import { statusInfo } from './listingStatus';
import { requiredPhotoSlots } from './photoSlots';
import { checkFile } from './media';
import { emptyForm, listingPayload, propertyPayload } from '../state/wizardForm';

describe('situação do anúncio', () => {
  it('cada status tem rótulo e ações esperadas', () => {
    expect(statusInfo('RASCUNHO')).toMatchObject({ label: 'Rascunho', actions: ['continuar', 'remover'] });
    expect(statusInfo('PUBLICADO')).toMatchObject({ label: 'Publicado', actions: ['editar', 'pausar', 'encerrar'] });
    expect(statusInfo('PAUSADO')).toMatchObject({ label: 'Pausado', actions: ['editar', 'reativar', 'encerrar'] });
    expect(statusInfo('EXPIRADO')).toMatchObject({ label: 'Expirado', actions: ['renovar', 'remover'] });
    expect(statusInfo('ALUGADO')).toMatchObject({ label: 'Alugado', actions: [] });
  });
  it('status desconhecido não quebra e não inventa "Em análise"', () => {
    expect(statusInfo('EM_ANALISE')).toMatchObject({ label: 'Situação indisponível', actions: [] });
    expect(statusInfo(undefined).label).toBe('Situação indisponível');
  });
});

describe('slots de foto', () => {
  const rooms = (q: Record<string, number>) => Object.entries(q).map(([tipo, quantidade]) => ({ tipo: tipo as never, quantidade }));
  it('casa com 2 quartos e 1 banheiro', () => {
    expect(requiredPhotoSlots('CASA', rooms({ quartos: 2, banheiros: 1 }))).toEqual(['Capa', 'Fachada', 'Quarto 1', 'Quarto 2', 'Banheiro 1']);
  });
  it('apartamento pede fachada do prédio e portaria', () => {
    expect(requiredPhotoSlots('APARTAMENTO', [])).toEqual(['Capa', 'Fachada do Prédio', 'Entrada / Portaria']);
  });
  it('mudar cômodos recalcula sem afetar slots existentes', () => {
    const a = requiredPhotoSlots('CASA', rooms({ quartos: 1 }));
    const b = requiredPhotoSlots('CASA', rooms({ quartos: 2 }));
    expect(b.slice(0, a.length)).toEqual(a);
  });
});

describe('formatadores', () => {
  it('BRL', () => {
    expect(formatBRL('1500.00')).toBe('R$ 1.500');
    expect(formatBRL(null)).toBe('R$ 0');
  });
  it('parseBRL nunca envia texto formatado', () => {
    expect(parseBRL('1.234,56')).toBe('1234.56');
    expect(parseBRL('1500')).toBe('1500.00');
    expect(parseBRL('R$ 2.000')).toBe('2000.00');
    expect(parseBRL('0')).toBe('0.00');
    expect(parseBRL('')).toBeNull();
  });
  it('decimalToInput', () => { expect(decimalToInput('1234.50')).toBe('1.234,50'); expect(decimalToInput(null)).toBe(''); });
  it('máscaras', () => {
    expect(maskCep('01310100')).toBe('01310-100');
    expect(maskCep('0131')).toBe('0131');
    expect(maskPhone('11987654321')).toBe('(11) 98765-4321');
  });
  it('endereço resumido', () => {
    expect(shortAddress({ bairro: 'Centro', cidade: 'Natal', estado: 'RN' })).toBe('Centro, Natal – RN');
    expect(shortAddress({})).toBe('Endereço não informado');
  });
});

describe('completude para publicar', () => {
  it('formulário vazio aponta pendências e a primeira etapa', () => {
    const f = emptyForm();
    const m = missingForPublish(f, new Set(), requiredPhotoSlots(f.tipo, f.rooms));
    expect(m.map((x) => x.step)).toContain(1);
    expect(firstPendingStep(m)).toBe(1);
  });
  it('formulário completo não tem pendências', () => {
    const f = { ...emptyForm(), area_m2: 50, cep: '01310-100', logradouro: 'Av. Paulista', numero: '1', bairro: 'Bela Vista',
      cidade: 'São Paulo', estado: 'SP', aluguel: '1.500', titulo: 'Casa boa', descricao: 'Descrição' };
    const slots = requiredPhotoSlots(f.tipo, f.rooms);
    expect(missingForPublish(f, new Set(slots), slots)).toEqual([]);
    expect(firstPendingStep([])).toBe(7);
  });
});

describe('payloads só com campos documentados', () => {
  it('imóvel', () => {
    const f = emptyForm();
    expect(Object.keys(propertyPayload(f, 1))).toEqual(['tipo', 'area_m2']);
    expect(Object.keys(propertyPayload(f, 2))).toEqual(['features', 'rooms']);
    expect(propertyPayload(f, 2).rooms).toEqual([]); // só cômodos com quantidade > 0
  });
  it('anúncio: opcionais vazios viram null', () => {
    const p = listingPayload({ ...emptyForm(), aluguel: '1.234,56' }, 5);
    expect(p).toMatchObject({ aluguel: '1234.56', condominio_valor: null, iptu_valor: null });
  });
});

describe('validação de arquivo', () => {
  it('aceita JPEG pequeno e recusa PDF e foto grande', () => {
    expect(checkFile({ name: 'a.jpg', type: 'image/jpeg', size: 1000 }, 'FOTO')).toBeNull();
    expect(checkFile({ name: 'a.pdf', type: 'application/pdf', size: 1000 }, 'FOTO')).toMatch(/JPG/);
    expect(checkFile({ name: 'a.jpg', type: 'image/jpeg', size: 11 * 1024 * 1024 }, 'FOTO')).toMatch(/10 MB/);
    expect(checkFile({ name: 'v.mov', type: 'video/quicktime', size: 1000 }, 'VIDEO')).toBeNull();
  });
});
