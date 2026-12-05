import { IonContent, IonPage, IonRefresher, IonRefresherContent, useIonToast } from '@ionic/react';
import { Building2 } from 'lucide-react';
import { useCallback, type ReactNode } from 'react';
import { OfflineBanner } from '../components/States';
import { statusInfo } from '../domain/listingStatus';
import { useOnline } from '../hooks/useOnline';

/** Peças comuns às telas desenhadas no mockup (classes Tailwind dentro de `.mk`). */

export function Tela({ topo, children, atualizar, corpo = 'px-4 pt-3.5 pb-8 space-y-3.5' }: {
  topo: ReactNode; children: ReactNode; atualizar?: () => Promise<unknown>; corpo?: string;
}) {
  const online = useOnline();
  return (
    <IonPage className="mk">
      {topo}
      <OfflineBanner show={!online} />
      <IonContent className="mk-canvas">
        {atualizar && (
          <IonRefresher slot="fixed" onIonRefresh={(e) => { void atualizar().finally(() => e.detail.complete()); }}>
            <IonRefresherContent />
          </IonRefresher>
        )}
        <div className={corpo}>{children}</div>
      </IonContent>
    </IonPage>
  );
}

/** Aviso em pílula no topo, como o "Toast Interno" do mockup. */
export function useAviso() {
  const [toast] = useIonToast();
  return useCallback((message: string) => { void toast({ message, duration: 3200, position: 'top', cssClass: 'mk-toast' }); }, [toast]);
}

export function SeloStatus({ status, className = 'text-[9px]' }: { status: string; className?: string }) {
  const cor = status === 'PUBLICADO' ? 'bg-ice text-brand' : status === 'ALUGADO' ? 'bg-brand text-white' : 'bg-gray-100 text-soft';
  return <span className={`px-2 py-0.5 rounded-full font-bold ${cor} ${className}`}>{statusInfo(status).label}</span>;
}

export function Capa({ url }: { url: string | null }) {
  return url
    ? <img src={url} alt="" loading="lazy" className="w-16 h-16 rounded-[12px] object-cover shrink-0" />
    : <span className="w-16 h-16 rounded-[12px] bg-canvas text-soft flex items-center justify-center shrink-0"><Building2 className="w-6 h-6" /></span>;
}

export const cartao = 'bg-white rounded-[16px] shadow-[0_2px_10px_color-mix(in_srgb,var(--a-primary)_6%,transparent)]';

/** Logo do mockup: três arcos orbitais à esquerda de "Aluguel360". */
export function Logo({ className = 'h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 54" className={`w-auto ${className}`} fill="none" role="img" aria-label="Aluguel360">
      <g className="stroke-teal" strokeLinecap="round">
        <path d="M25 11C14 14.5 9.5 24 12.8 33.5C15 40 21 43.8 27 44.8" strokeWidth="3.2" />
        <path d="M19.5 14C10.5 17.5 6.8 25.8 9.6 34.2C11.6 40 16.5 43.4 21.8 44.4" strokeWidth="1.8" opacity="0.8" />
        <path d="M14.5 17.5C7.2 21 4.4 28 6.8 35C8.5 39.8 12.5 42.8 17 43.8" strokeWidth="1.1" opacity="0.45" />
      </g>
      <text x="25" y="37" fontWeight="700" fontSize="28" letterSpacing="-0.5">
        <tspan className="fill-teal">Aluguel</tspan><tspan className="fill-white" fontWeight="500">360</tspan>
      </text>
    </svg>
  );
}
