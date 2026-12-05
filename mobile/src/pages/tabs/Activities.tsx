import { IonButton, IonContent, IonInfiniteScroll, IonInfiniteScrollContent, IonPage, IonRefresher, IonRefresherContent, useIonRouter, useIonToast } from '@ionic/react';
import { notificationsOffOutline } from 'ionicons/icons';
import { useCallback, useEffect, useState } from 'react';
import { messageOf } from '../../api/errors';
import { notificationsApi } from '../../api/services';
import type { AppNotification } from '../../api/types';
import { SubHeader } from '../../components/SubHeader';
import { EmptyState, ErrorState, LoadingList, OfflineBanner } from '../../components/States';
import { relativeTime } from '../../domain/formatters';
import { useOnline } from '../../hooks/useOnline';
import { listingsStore } from '../../state/listingsStore';

/**
 * Notificações persistidas (/notifications/). Hoje quase nada as cria no backend (F-14),
 * então o estado vazio é o caso mais comum. Mensagens/interessados não existem na API.
 */
export default function Activities() {
  const router = useIonRouter();
  const online = useOnline();
  const [toast] = useIonToast();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const page = await notificationsApi.list();
      setItems(page.results); setNext(page.next); setStatus('ready');
    } catch (e) { setError(messageOf(e)); setStatus((s) => (s === 'ready' ? s : 'error')); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function loadMore() {
    if (!next) return;
    try { const page = await notificationsApi.list(next); setItems((x) => [...x, ...page.results]); setNext(page.next); }
    catch (e) { void toast({ message: messageOf(e), duration: 3000 }); }
  }

  async function open(n: AppNotification) {
    if (!n.lida && online) {
      try { await notificationsApi.read(n.id); setItems((x) => x.map((i) => (i.id === n.id ? { ...i, lida: true } : i))); } catch { /* segue */ }
    }
    // Só aceita um UUID: dado vindo do servidor nunca vira caminho de navegação arbitrário.
    const raw = n.data?.listing_id;
    const listingId = typeof raw === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(raw) ? raw : null;
    // Só abre o anúncio se ele pertence ao usuário (está na carteira carregada).
    if (listingId) {
      await listingsStore.ensureLoaded();
      if (listingsStore.find(listingId)) router.push(`/tabs/imoveis/${listingId}`);
    }
  }

  async function readAll() {
    setBusy(true);
    try {
      await notificationsApi.readAll();
      setItems((x) => x.map((i) => ({ ...i, lida: true })));
      void toast({ message: 'Todas as atividades foram marcadas como lidas.', duration: 2500 });
    } catch (e) { void toast({ message: messageOf(e), duration: 3000 }); }
    finally { setBusy(false); }
  }

  const unread = items.some((i) => !i.lida);

  return (
    <IonPage>
      <SubHeader title="Atividades" back="/tabs/inicio" />
      <OfflineBanner show={!online} cached={items.length > 0} />
      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={(e) => load().finally(() => e.detail.complete())}><IonRefresherContent /></IonRefresher>
        <div className="page-pad stack">
          <p className="muted">Novidades sobre os seus anúncios.</p>
          {status === 'loading' && <LoadingList rows={3} />}
          {status === 'error' && <ErrorState message={error} onRetry={() => { setStatus('loading'); void load(); }} />}
          {status === 'ready' && items.length === 0 && (
            <EmptyState icon={notificationsOffOutline} title="Nenhuma atividade por enquanto"
              text="Quando houver novidades sobre seus anúncios, elas aparecem aqui." />
          )}
          {unread && (
            <IonButton fill="outline" expand="block" disabled={busy || !online} onClick={readAll}>Marcar todas como lidas</IonButton>
          )}
          {items.map((n) => (
            <button key={n.id} type="button" className="card card-button" onClick={() => open(n)}
              aria-label={`${n.lida ? '' : 'Nova. '}${n.titulo}. ${n.mensagem}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <strong>{n.titulo}</strong>
                {!n.lida && <span className="chip chip-published">Nova</span>}
              </div>
              <p style={{ margin: '4px 0' }}>{n.mensagem}</p>
              <span className="muted">{relativeTime(n.created_at)}</span>
            </button>
          ))}
        </div>
        <IonInfiniteScroll disabled={!next} onIonInfinite={(e) => loadMore().finally(() => e.target.complete())}>
          <IonInfiniteScrollContent />
        </IonInfiniteScroll>
      </IonContent>
    </IonPage>
  );
}
