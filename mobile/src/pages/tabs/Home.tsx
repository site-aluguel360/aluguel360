import { IonButton, IonContent, IonIcon, IonPage, IonRefresher, IonRefresherContent, useIonRouter } from '@ionic/react';
import { businessOutline, chevronForward, homeOutline, informationCircleOutline } from 'ionicons/icons';
import { useEffect, useState } from 'react';
import type { ListingStatus } from '../../api/types';
import { useSession } from '../../auth/SessionContext';
import { BrandHeader } from '../../components/BrandHeader';
import { ListingCard } from '../../components/ListingCard';
import { EmptyState, ErrorState, LoadingList, OfflineBanner } from '../../components/States';
import { firstName, todayLong } from '../../domain/formatters';
import { useOnline } from '../../hooks/useOnline';
import { listingsStore, useListings } from '../../state/listingsStore';

const HOME_FILTERS: { value: ListingStatus | 'TODOS'; label: string }[] = [
  { value: 'TODOS', label: 'Todos' },
  { value: 'PUBLICADO', label: 'Publicados' },
  { value: 'PAUSADO', label: 'Pausados' },
  { value: 'RASCUNHO', label: 'Rascunhos' },
];

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Início — layout do mockup (aplicativo_projeto/referencias/home-aluguel360.png), com as
 * divergências decididas: sem "Em análise" (D-01), sem contador de mensagens (D-06),
 * textos com contraste AA (D-07) e rolagem única (D-08).
 * Totais calculados sobre /listings/mine/ (D-03).
 */
export default function Home() {
  const { user } = useSession();
  const router = useIonRouter();
  const online = useOnline();
  const { items, next, status, error } = useListings();
  const [filter, setFilter] = useState<ListingStatus | 'TODOS'>('TODOS');

  useEffect(() => { void listingsStore.ensureLoaded(); }, []);

  const count = (...s: ListingStatus[]) => items.filter((i) => s.includes(i.status)).length;
  const total = items.length;
  const published = count('PUBLICADO');
  const paused = count('PAUSADO', 'EXPIRADO');
  const drafts = count('RASCUNHO');
  const rented = count('ALUGADO');
  const segments = [
    { label: 'Publicados', n: published, color: 'var(--a-highlight)' },
    { label: 'Pausados', n: paused, color: 'var(--a-segPaused)' },
    { label: 'Rascunhos', n: drafts, color: 'var(--a-segDraft)' },
    { label: 'Alugados', n: rented, color: 'var(--a-onDark)' },
  ].filter((s) => s.n > 0);

  const recent = items.filter((l) => filter === 'TODOS' || l.status === filter).slice(0, 3);

  // "Precisa da sua atenção": só situações reais que pedem ação do proprietário.
  const attention = [
    drafts && { text: plural(drafts, 'cadastro não concluído', 'cadastros não concluídos'), filtro: 'RASCUNHO' },
    count('PAUSADO') && { text: plural(count('PAUSADO'), 'anúncio pausado', 'anúncios pausados'), filtro: 'PAUSADO' },
    count('EXPIRADO') && { text: plural(count('EXPIRADO'), 'anúncio expirado', 'anúncios expirados'), filtro: 'EXPIRADO' },
  ].filter(Boolean) as { text: string; filtro: string }[];

  return (
    <IonPage>
      <BrandHeader />
      <OfflineBanner show={!online} cached={items.length > 0} />
      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={(e) => listingsStore.refresh().finally(() => e.detail.complete())}>
          <IonRefresherContent />
        </IonRefresher>
        <div className="page-pad home">
          <div className="greeting">
            <p className="date">{todayLong()}</p>
            <h1>Olá{user?.nome ? `, ${firstName(user.nome)}` : ''}!</h1>
            <p className="muted">Tudo sob controle com seus imóveis?</p>
          </div>

          {status === 'loading' && <LoadingList rows={2} />}
          {status === 'error' && !items.length && <ErrorState message={error ?? ''} onRetry={() => listingsStore.refresh()} />}

          {(status === 'ready' || items.length > 0) && total === 0 && (
            <EmptyState icon={homeOutline} title="Você ainda não cadastrou imóveis"
              text="Cadastre seu primeiro imóvel. Você pode salvar e continuar depois."
              action={<IonButton onClick={() => router.push('/cadastro')} disabled={!online}>Cadastrar imóvel</IonButton>} />
          )}

          {total > 0 && (
            <>
              <section className="portfolio" aria-label="Resumo da carteira">
                <div className="portfolio-head">
                  <div>
                    <p className="portfolio-label">Minha carteira de imóveis</p>
                    <p className="total">{String(total).padStart(2, '0')}{next ? '+' : ''} {total === 1 && !next ? 'imóvel' : 'imóveis'}</p>
                  </div>
                  <IonIcon icon={businessOutline} aria-hidden="true" />
                </div>
                <div className="portfolio-divider" />
                <div className="segbar" aria-hidden="true">
                  {segments.map((s) => <span key={s.label} style={{ flex: s.n, background: s.color }} />)}
                </div>
                <div className="seg-legend">
                  {segments.map((s) => (
                    <span key={s.label}><span className="dot" style={{ background: s.color }} />{s.label} ({s.n})</span>
                  ))}
                </div>
              </section>

              <button type="button" className="soft-card" onClick={() => router.push('/cadastro')} disabled={!online}>
                <span className="soft-icon" aria-hidden="true"><IonIcon icon={homeOutline} /></span>
                <span className="soft-text">
                  <strong>Cadastrar novo imóvel</strong>
                  <span>Publique de forma simples e guiada.</span>
                </span>
                <IonIcon icon={chevronForward} aria-hidden="true" />
              </button>

              <div className="section-head">
                <h2>Meus imóveis</h2>
                <button type="button" className="link" onClick={() => router.push('/tabs/imoveis')}>
                  Ver todos <IonIcon icon={chevronForward} aria-hidden="true" />
                </button>
              </div>
              <div className="pills" role="group" aria-label="Filtrar por situação">
                {HOME_FILTERS.map((f) => (
                  <button key={f.value} type="button" className={`pill ${filter === f.value ? 'active' : ''}`}
                    aria-pressed={filter === f.value} onClick={() => setFilter(f.value)}>{f.label}</button>
                ))}
              </div>
              <div className="stack">
                {recent.length === 0 && <p className="muted">Nenhum imóvel nesta situação.</p>}
                {recent.map((l) => (
                  <ListingCard key={l.id} listing={l} onOpen={() => router.push(`/anuncio/${l.id}`)}
                    onEdit={() => router.push(`/cadastro/${l.id}`)} />
                ))}
              </div>

              {attention.length > 0 && (
                <button type="button" className="soft-card attention-card" style={{ marginTop: 16 }}
                  onClick={() => router.push(`/tabs/imoveis?filtro=${attention[0].filtro}`)}>
                  <IonIcon className="attention-icon" icon={informationCircleOutline} aria-hidden="true" />
                  <span className="soft-text">
                    <strong>Precisa da sua atenção</strong>
                    <span>{attention.map((a) => a.text).join(' · ')}</span>
                  </span>
                  <IonIcon icon={chevronForward} aria-hidden="true" />
                </button>
              )}
            </>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
}
