import { IonButton, IonIcon, IonSkeletonText } from '@ionic/react';
import { alertCircleOutline, cloudOfflineOutline } from 'ionicons/icons';
import type { ReactNode } from 'react';

export function LoadingList({ rows = 3 }: { rows?: number }) {
  return (
    <div className="stack" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="card listing-card">
          <IonSkeletonText animated style={{ width: 84, height: 84, borderRadius: 8 }} />
          <div className="info">
            <IonSkeletonText animated style={{ width: '70%' }} />
            <IonSkeletonText animated style={{ width: '50%' }} />
            <IonSkeletonText animated style={{ width: '30%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="state">
      <IonIcon icon={icon} aria-hidden="true" />
      <p className="title-lg">{title}</p>
      {text && <p className="muted">{text}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state" role="alert">
      <IonIcon icon={alertCircleOutline} aria-hidden="true" />
      <p className="title-lg">Não foi possível carregar</p>
      <p className="muted">{message}</p>
      {onRetry && <IonButton onClick={onRetry}>Tentar novamente</IonButton>}
    </div>
  );
}

export function OfflineBanner({ show, cached }: { show: boolean; cached?: boolean }) {
  if (!show) return null;
  return (
    <div className="offline-banner" role="status">
      <IonIcon icon={cloudOfflineOutline} aria-hidden="true" /> Sem conexão.
      {cached ? ' Mostrando os últimos dados carregados.' : ' Algumas ações estão indisponíveis.'}
    </div>
  );
}

export function FieldError({ msg }: { msg?: string }) {
  return msg ? <p className="field-error" role="alert">{msg}</p> : null;
}
