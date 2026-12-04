import { IonButton, IonHeader, IonIcon, IonToolbar, useIonRouter } from '@ionic/react';
import { notificationsOutline } from 'ionicons/icons';
import type { ReactNode } from 'react';

/** Cabeçalho das abas com o logo oficial (o mesmo do cabeçalho do site). */
export function BrandHeader({ children }: { children?: ReactNode }) {
  const router = useIonRouter();
  return (
    <IonHeader className="ion-no-border brand-header">
      <IonToolbar>
        <img slot="start" className="brand-pill" src="/logo-pill.svg" alt="Aluguel360" />
        <IonButton slot="end" fill="clear" className="bell" aria-label="Notificações" onClick={() => router.push('/tabs/atividades')}>
          <IonIcon slot="start" icon={notificationsOutline} aria-hidden="true" />Notificações
        </IonButton>
      </IonToolbar>
      {children}
    </IonHeader>
  );
}

/** Título de página no estilo do site: título forte + descrição curta. */
export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="page-title">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}
