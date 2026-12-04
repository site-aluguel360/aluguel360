import { IonButton, IonContent, IonInput, IonItem, IonList, IonPage } from '@ionic/react';
import { useState } from 'react';
import { messageOf } from '../../api/errors';
import { usersApi } from '../../api/services';
import { useSession } from '../../auth/SessionContext';
import { SubHeader } from '../../components/SubHeader';
import { useOnline } from '../../hooks/useOnline';

/** Exclusão em duas etapas: explicar + digitar EXCLUIR. A API desativa a conta (exclusão lógica). */
export default function DeleteAccount() {
  const { clearLocal } = useSession();
  const online = useOnline();
  const [typed, setTyped] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function confirm() {
    if (busy) return;
    setBusy(true);
    try { await usersApi.deleteMe(); await clearLocal(); }
    catch (e) { setError(messageOf(e)); setBusy(false); }
  }

  return (
    <IonPage>
      <SubHeader title="Excluir conta" back="/tabs/perfil" />
      <IonContent className="ion-padding">
        <div className="stack">
          <p className="title-lg">O que acontece ao excluir</p>
          <ul>
            <li>Sua conta é desativada e você sai deste aparelho.</li>
            <li>Você não consegue mais entrar com este e-mail.</li>
            <li>Seus anúncios deixam de ser gerenciáveis por você.</li>
          </ul>
          <p>Para confirmar, digite <strong>EXCLUIR</strong> abaixo.</p>
          <IonList lines="full"><IonItem>
            <IonInput label="Digite EXCLUIR" labelPlacement="stacked" value={typed} autocapitalize="characters" onIonInput={(e) => setTyped(e.detail.value ?? '')} />
          </IonItem></IonList>
          {error && <div className="error-box" role="alert">{error}</div>}
          <IonButton expand="block" color="danger" disabled={typed.trim() !== 'EXCLUIR' || busy || !online} onClick={confirm}>
            {busy ? 'Excluindo…' : 'Excluir minha conta'}
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
}
