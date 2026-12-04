import { IonButton, IonContent, IonPage, useIonAlert, useIonToast } from '@ionic/react';
import { phonePortraitOutline } from 'ionicons/icons';
import { useCallback, useEffect, useState } from 'react';
import { messageOf } from '../../api/errors';
import { usersApi } from '../../api/services';
import type { UserSession } from '../../api/types';
import { EmptyState, ErrorState, LoadingList } from '../../components/States';
import { SubHeader } from '../../components/SubHeader';
import { formatDate } from '../../domain/formatters';
import { useOnline } from '../../hooks/useOnline';

/** A API não identifica qual sessão é a deste aparelho, então nenhuma é destacada como "atual". */
export default function Sessions() {
  const online = useOnline();
  const [alert] = useIonAlert();
  const [toast] = useIonToast();
  const [items, setItems] = useState<UserSession[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try { setItems((await usersApi.sessions()).results.filter((s) => s.is_active)); } catch (e) { setError(messageOf(e)); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const end = (s: UserSession) => alert({
    header: 'Desconectar aparelho?',
    message: 'Esse acesso será encerrado. Se for este aparelho, você poderá precisar entrar de novo.',
    buttons: [{ text: 'Cancelar', role: 'cancel' }, {
      text: 'Desconectar', role: 'destructive', handler: () => {
        usersApi.endSession(s.id).then(load).then(() => toast({ message: 'Aparelho desconectado.', duration: 2500 }))
          .catch((e) => toast({ message: messageOf(e), duration: 3000 }));
      },
    }],
  });

  return (
    <IonPage>
      <SubHeader title="Aparelhos conectados" back="/tabs/perfil" />
      <IonContent>
        <div className="page-pad stack">
          {!items && !error && <LoadingList rows={2} />}
          {error && <ErrorState message={error} onRetry={load} />}
          {items?.length === 0 && <EmptyState icon={phonePortraitOutline} title="Nenhum acesso ativo encontrado" />}
          {items?.map((s) => (
            <div key={s.id} className="card">
              <p style={{ margin: 0, fontWeight: 700 }}>{s.device_name || 'Aparelho sem nome'}</p>
              <p className="muted" style={{ margin: '4px 0', wordBreak: 'break-word' }}>{(s.device_info || '').slice(0, 80)}</p>
              <p className="muted" style={{ margin: 0 }}>Desde {formatDate(s.created_at)}</p>
              <IonButton className="small-action" fill="outline" color="danger" disabled={!online} onClick={() => end(s)}>Desconectar</IonButton>
            </div>
          ))}
        </div>
      </IonContent>
    </IonPage>
  );
}
