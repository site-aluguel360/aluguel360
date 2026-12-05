import type { Listing } from '../api/types';

/**
 * DADOS SIMULADOS — a API ainda não tem os domínios de interessados e de avaliações
 * (o schema só prevê o tipo de notificação NOVA_MENSAGEM, sem endpoint que os sirva).
 * Outra equipe vai implementá-los; até lá as telas funcionam com este módulo.
 *
 * Os registros são derivados dos anúncios REAIS do proprietário, de forma determinística:
 * cada imóvel recebe sempre os mesmos interessados e avaliações, e nenhum nome de imóvel
 * é inventado. Trocar este módulo pelas chamadas reais não deve exigir mudança nas telas.
 */

export type LeadChannel = 'whatsapp' | 'chat' | 'email';

export interface LeadMessage {
  id: string;
  autor: 'interessado' | 'proprietario';
  texto: string;
  quando: string;
}

export interface Lead {
  id: string;
  listingId: string;
  listingTitulo: string;
  nome: string;
  iniciais: string;
  canal: LeadChannel;
  naoLido: boolean;
  quando: string;
  mensagens: LeadMessage[];
}

export interface Review {
  id: string;
  listingId: string;
  listingTitulo: string;
  autor: string;
  nota: number;
  quando: string;
  comentario: string;
  resposta: string;
}

const NOMES = [
  'Olívia Siqueira', 'Mário Silva', 'Beatriz Nogueira', 'João Rodrigues',
  'Camila Andrade', 'Lucas Mendes', 'Patrícia Gomes', 'Rafael Duarte',
];

const PERGUNTAS = [
  'Olá! Vi o anúncio no Aluguel360 e gostaria de agendar uma visita amanhã pela manhã.',
  'Aceita pet de pequeno porte? O valor do IPTU já está incluso no aluguel?',
  'Tenho interesse para início imediato. A caução pode ser parcelada?',
  'A localização é ótima! Qual o valor total mensal somando condomínio e taxas?',
];

const COMENTARIOS = [
  'Imóvel bem localizado e arejado. O atendimento do proprietário foi rápido e transparente com as taxas.',
  'O imóvel é exatamente como nas fotos. Apenas o barulho da rua incomoda um pouco à noite.',
  'Bem cuidado e correspondente ao anúncio. A localização facilita o acesso a serviços próximos.',
  'Excelente custo-benefício, tudo funcionando perfeitamente e entrega no prazo combinado.',
];

const CANAIS: LeadChannel[] = ['whatsapp', 'chat', 'email'];
const QUANDO = ['10:42', '09:15', '08:50', 'Ontem', '02/12'];

/** Hash estável de uma string: o mesmo anúncio gera sempre o mesmo conteúdo simulado. */
function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function iniciais(nome: string): string {
  const p = nome.split(' ');
  return ((p[0]?.[0] ?? '') + (p[p.length - 1]?.[0] ?? '')).toUpperCase();
}

/** Interessados simulados: os anúncios com mais favoritos recebem mais contatos. */
export function mockLeads(listings: Listing[]): Lead[] {
  return listings.flatMap((l) => {
    const h = hash(l.id);
    const quantos = 1 + (h % 2);
    return Array.from({ length: quantos }, (_, i) => {
      const k = h + i * 7;
      const nome = NOMES[k % NOMES.length];
      const pergunta = PERGUNTAS[k % PERGUNTAS.length];
      const naoLido = (k + i) % 3 !== 0;
      return {
        id: `${l.id}-lead-${i}`,
        listingId: l.id,
        listingTitulo: l.titulo,
        nome,
        iniciais: iniciais(nome),
        canal: CANAIS[k % CANAIS.length],
        naoLido,
        quando: QUANDO[k % QUANDO.length],
        mensagens: [
          { id: `${l.id}-${i}-1`, autor: 'interessado' as const, texto: pergunta, quando: QUANDO[k % QUANDO.length] },
          ...(naoLido
            ? []
            : [{
                id: `${l.id}-${i}-2`,
                autor: 'proprietario' as const,
                texto: 'Olá! Obrigado pelo contato. Respondo com os detalhes ainda hoje.',
                quando: QUANDO[k % QUANDO.length],
              }]),
        ],
      };
    });
  });
}

/** Avaliações simuladas: notas de 4 a 5, algumas já respondidas. */
export function mockReviews(listings: Listing[]): Review[] {
  return listings.flatMap((l) => {
    const h = hash(l.id);
    const quantos = h % 3 === 0 ? 0 : 1 + (h % 2);
    return Array.from({ length: quantos }, (_, i) => {
      const k = h + i * 13;
      const respondida = k % 3 === 0;
      return {
        id: `${l.id}-rev-${i}`,
        listingId: l.id,
        listingTitulo: l.titulo,
        autor: NOMES[(k + 3) % NOMES.length],
        nota: 4 + (k % 2),
        quando: ['Há 2 dias', 'Há 1 semana', 'Há 2 semanas', 'Há 3 semanas'][k % 4],
        comentario: COMENTARIOS[k % COMENTARIOS.length],
        resposta: respondida ? 'Obrigado pelo retorno! Seguimos à disposição para o que precisar.' : '',
      };
    });
  });
}

export function mockRating(listings: Listing[], listingId?: string): { media: number; total: number } {
  const revs = mockReviews(listings).filter((r) => !listingId || r.listingId === listingId);
  if (!revs.length) return { media: 0, total: 0 };
  const soma = revs.reduce((a, r) => a + r.nota, 0);
  return { media: Math.round((soma / revs.length) * 10) / 10, total: revs.length };
}
