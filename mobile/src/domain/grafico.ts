export type Periodo = '7d' | '30d' | 'mes';

export const PERIODOS: { id: Periodo; rotulo: string }[] = [
  { id: '7d', rotulo: '7 dias' }, { id: '30d', rotulo: '30 dias' }, { id: 'mes', rotulo: 'Mês atual' },
];

const SEMANAS = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'];
const BARRAS: Record<Periodo, [string[], number[]]> = {
  '7d': [['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'], [0.11, 0.13, 0.15, 0.12, 0.17, 0.18, 0.14]],
  '30d': [SEMANAS, [0.21, 0.24, 0.26, 0.29]],
  mes: [SEMANAS, [0.22, 0.25, 0.27, 0.26]],
};

/** Distribui o total REAL de visualizações. A API só tem acumulados: o formato é ilustrativo. */
export function barras(total: number, periodo: Periodo) {
  const [rotulos, pesos] = BARRAS[periodo];
  return pesos.map((p, i) => ({ rotulo: rotulos[i], views: Math.round(total * p) }));
}
