import { IonButton, IonContent, IonInfiniteScroll, IonInfiniteScrollContent, IonPage, IonRefresher, IonRefresherContent, IonSearchbar, IonToolbar, useIonRouter } from '@ionic/react';
import { homeOutline, searchOutline } from 'ionicons/icons';
import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { BrandHeader, PageTitle } from '../../components/BrandHeader';
import { ListingCard } from '../../components/ListingCard';
import { EmptyState, ErrorState, LoadingList, OfflineBanner } from '../../components/States';
import { STATUS_FILTERS } from '../../domain/listingStatus';
import { useOnline } from '../../hooks/useOnline';
import { listingsStore, useListings } from '../../state/listingsStore';

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/**
 * Busca e filtros LOCAIS sobre os itens carregados: /listings/mine/ não tem busca nem filtro
 * por situação (F-03). Ordem = a do servidor (mais recentes publicados primeiro).
 */
export default function Listings() {
  const router = useIonRouter();
  const online = useOnline();
  const location = useLocation();
  const { items, next, status, error, moreError } = useListings();
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [filter, setFilter] = useState<string>('TODOS');

  useEffect(() => { void listingsStore.ensureLoaded(); }, []);
  useEffect(() => {
    const f = new URLSearchParams(location.search).get('filtro');
    if (f && STATUS_FILTERS.some((x) => x.value === f)) setFilter(f);
  }, [location.search]);
  useEffect(() => { const t = setTimeout(() => setDebounced(query), 300); return () => clearTimeout(t); }, [query]);

  const visible = useMemo(() => {
    const q = norm(debounced.trim());
    return items.filter((l) => {
      if (filter !== 'TODOS' && l.status !== filter) return false;
      if (!q) return true;
      const a = l.property_address;
      return norm([l.titulo, a.logradouro, a.bairro, a.cidade, a.estado, a.cep].join(' ')).includes(q);
    });
  }, [items, filter, debounced]);

  const filtering = filter !== 'TODOS' || debounced.trim() !== '';

  return (
    <IonPage>
      <BrandHeader>
        <IonToolbar className="search-toolbar">
          <IonSearchbar value={query} onIonInput={(e) => setQuery(e.detail.value ?? '')} placeholder="Buscar por título ou endereço"
            showClearButton="always" aria-label="Buscar imóveis" />
        </IonToolbar>
      </BrandHeader>
      <OfflineBanner show={!online} cached={items.length > 0} />
      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={(e) => listingsStore.refresh().finally(() => e.detail.complete())}>
          <IonRefresherContent />
        </IonRefresher>
        <div className="page-pad stack">
          <PageTitle title="Meus imóveis" subtitle="Acompanhe a situação de cada anúncio e continue cadastros pendentes." />
          <IonButton expand="block" onClick={() => router.push('/cadastro')} disabled={!online}>Cadastrar novo imóvel</IonButton>

          <div className="pills" role="group" aria-label="Filtrar por situação">
            {STATUS_FILTERS.map((f) => (
              <button key={f.value} type="button" className={`pill ${filter === f.value ? 'active' : ''}`}
                aria-pressed={filter === f.value} onClick={() => setFilter(f.value)}>{f.label}</button>
            ))}
          </div>

          {next && debounced.trim() && <p className="muted">Mostrando resultados dos imóveis já carregados. Role até o fim para carregar mais.</p>}

          {status === 'loading' && <LoadingList />}
          {status === 'error' && !items.length && <ErrorState message={error ?? ''} onRetry={() => listingsStore.refresh()} />}

          {status !== 'loading' && items.length === 0 && status !== 'error' && (
            <EmptyState icon={homeOutline} title="Nenhum imóvel cadastrado" text="Comece cadastrando seu primeiro imóvel." />
          )}
          {items.length > 0 && visible.length === 0 && (
            <EmptyState icon={searchOutline} title="Nenhum imóvel encontrado" text="Tente outra palavra ou outro filtro."
              action={filtering ? <IonButton fill="outline" onClick={() => { setQuery(''); setFilter('TODOS'); }}>Limpar busca e filtros</IonButton> : undefined} />
          )}

          {visible.map((l) => <ListingCard key={l.id} listing={l} showStats onOpen={() => router.push(`/anuncio/${l.id}`)} />)}

          {moreError && (
            <div className="error-box" role="alert">
              {moreError} <IonButton fill="clear" size="small" onClick={() => listingsStore.loadMore()}>Tentar carregar mais</IonButton>
            </div>
          )}
        </div>
        <IonInfiniteScroll disabled={!next || !!moreError} onIonInfinite={(e) => listingsStore.loadMore().finally(() => e.target.complete())}>
          <IonInfiniteScrollContent loadingText="Carregando mais imóveis…" />
        </IonInfiniteScroll>
      </IonContent>
    </IonPage>
  );
}
