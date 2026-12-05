import { describe, expect, it } from 'vitest';
import { decimalToInput, formatBRL, maskCep, maskPhone, parseBRL, shortAddress } from './formatters';
import { barras } from './grafico';
import { statusInfo } from './listingStatus';
import { checkFile } from './media';

describe('situação do anúncio', () => {
  it('cada status tem o rótulo do mockup e a ação de um toque', () => {
    expect(statusInfo('PUBLICADO')).toEqual({ label: 'Ativo', acao: 'Pausar' });
    expect(statusInfo('PAUSADO')).toEqual({ label: 'Pausado', acao: 'Ativar' });
    expect(statusInfo('RASCUNHO')).toEqual({ label: 'Rascunho', acao: 'Publicar' });
    expect(statusInfo('ALUGADO')).toEqual({ label: 'Alugado', acao: '' });
  });
  it('status desconhecido não quebra', () => {
    expect(statusInfo('EM_ANALISE')).toEqual({ label: 'Indisponível', acao: '' });
    expect(statusInfo(undefined).acao).toBe('');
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

describe('validação de arquivo', () => {
  it('aceita JPEG pequeno e recusa PDF e foto grande', () => {
    expect(checkFile({ name: 'a.jpg', type: 'image/jpeg', size: 1000 }, 'FOTO')).toBeNull();
    expect(checkFile({ name: 'a.pdf', type: 'application/pdf', size: 1000 }, 'FOTO')).toMatch(/JPG/);
    expect(checkFile({ name: 'a.jpg', type: 'image/jpeg', size: 11 * 1024 * 1024 }, 'FOTO')).toMatch(/10 MB/);
    expect(checkFile({ name: 'v.mov', type: 'video/quicktime', size: 1000 }, 'VIDEO')).toBeNull();
  });
});

describe('barras do gráfico', () => {
  it('distribui o total sem inventar volume', () => {
    const b = barras(1000, '7d');
    expect(b).toHaveLength(7);
    expect(b.reduce((a, x) => a + x.views, 0)).toBeLessThanOrEqual(1000);
    expect(barras(0, '30d').every((x) => x.views === 0)).toBe(true);
  });
});
