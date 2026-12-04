import { IonButton, IonContent, IonIcon, IonPage } from '@ionic/react';
import { timeOutline } from 'ionicons/icons';

export default function SessionExpired({ onContinue }: { onContinue: () => void }) {
  return (
    <IonPage>
      <IonContent className="ion-padding">
        <div className="state" style={{ marginTop: '20vh' }}>
          <IonIcon icon={timeOutline} aria-hidden="true" />
          <p className="title-xl">Sua sessão expirou</p>
          <p className="muted">Por segurança, entre novamente para continuar. Seus dados salvos no servidor não foram perdidos.</p>
          <IonButton expand="block" onClick={onContinue}>Entrar de novo</IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
}
