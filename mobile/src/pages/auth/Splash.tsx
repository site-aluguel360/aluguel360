import { IonButton, IonContent, IonPage, IonSpinner } from '@ionic/react';
import { useSession } from '../../auth/SessionContext';

/** Decide Início ou Login. Sem spinner infinito: falha de rede mostra erro com "Tentar novamente". */
export default function Splash() {
  const { status, startupError, bootstrap } = useSession();
  return (
    <IonPage>
      <IonContent className="splash">
        <div className="state" style={{ marginTop: '30vh' }}>
          <img className="logo-dark" src="/logo-dark-bg.png" alt="Aluguel360" />
          <p className="splash-sub">Proprietário</p>
          {status === 'unreachable' ? (
            <div role="alert">
              <p className="title-lg">Não foi possível conectar</p>
              <p className="muted">{startupError}</p>
              <IonButton onClick={bootstrap}>Tentar novamente</IonButton>
            </div>
          ) : (
            <IonSpinner aria-label="Carregando" />
          )}
        </div>
      </IonContent>
    </IonPage>
  );
}
