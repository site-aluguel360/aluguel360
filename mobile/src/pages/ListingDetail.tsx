import { IonButton, IonContent, IonIcon, IonPage, IonSpinner, useIonAlert, useIonRouter, useIonToast } from '@ionic/react';
import { alertCircleOutline, cashOutline, chevronBack, chevronForward, eyeOutline, heartOutline, homeOutline, imageOutline, locationOutline, statsChartOutline, videocamOutline } from 'ionicons/icons';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { messageOf } from '../api/errors';
import { listingsApi, propertiesApi } from '../api/services';
import type { Listing } from '../api/types';
import { titleOf } from '../components/ListingCard';
import { EmptyState, OfflineBanner } from '../components/States';
import { StatusChip } from '../components/StatusChip';
import { SubHeader } from '../components/SubHeader';
import { formatBRL, formatDate, maskCep, toNumber } from '../domain/formatters';
import { FEATURES, GARANTIAS, PROPERTY_TYPES, ROOM_TYPES, labelOf } from '../domain/labels';
import { statusInfo, type ListingAction } from '../domain/listingStatus';
import { OFFLINE_ACTION_HINT, useOnline } from '../hooks/useOnline';
import { listingsStore, useListings } from '../state/listingsStore';
import { propertyLinks } from '../state/propertyLinks';

const ACTION_LABEL: Record<ListingAction, string> = {
  continuar: 'Continuar cadastro', editar: 'Editar', pausar: 'Pausar anúncio', reativar: 'Reativar anúncio',
  renovar: 'Renovar anúncio', encerrar: 'Encerrar anúncio', remover: 'Remover imóvel',
};

/**
 * Detalhe montado com os dados de /listings/mine/ (já carregados): GET /listings/{id}/ só encontra
 * anúncios PUBLICADOS e ainda conta visualização do próprio dono (F-04 / BR-02).
 */
export default function ListingDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useIonRouter();
  const online = useOnline();
  const [alert] = useIonAlert();
  const [toast] = useIonToast();
  const { items, status } = useListings();
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState(0);
  const listing = items.find((l) => l.id === id) ?? null;

  useEffect(() => { void listingsStore.ensureLoaded(); }, []);

  if (!listing) {
    return (
      <IonPage>
        <SubHeader title="Anúncio" back="/tabs/imoveis" />
        <IonContent>
          {status === 'loading' || status === 'idle'
            ? <div className="state"><IonSpinner aria-label="Carregando" /></div>
            : <EmptyState icon={alertCircleOutline} title="Este anúncio não está mais disponível"
                text="Ele pode ter sido removido. Volte para a lista e atualize."
                action={<IonButton onClick={() => router.push('/tabs/imoveis', 'back')}>Ver meus imóveis</IonButton>} />}
        </IonContent>
      </IonPage>
    );
  }

  const l: Listing = listing;
  const a = l.property_address;

  async function run(fn: () => Promise<unknown>, success: string, after?: () => void) {
    setBusy(true);
    try {
      await fn();
      await listingsStore.refresh();
      void toast({ message: success, duration: 3000 });
      after?.();
    } catch (e) {
      void toast({ message: `${messageOf(e)} A situação do anúncio não mudou.`, duration: 4000 });
    } finally { setBusy(false); }
  }

  function act(action: ListingAction) {
    switch (action) {
      case 'continuar':
      case 'editar':
        return router.push(`/cadastro/${l.id}`);
      case 'reativar':
      case 'renovar':
        // Publicar exige revisão e validação de completude (V.6): vai para a etapa de revisão.
        return router.push(`/cadastro/${l.id}?etapa=7`);
      case 'pausar':
        return alert({
          header: 'Pausar anúncio?',
          message: 'Seu anúncio deixa de aparecer nas buscas, mas você pode reativar depois.',
          buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: 'Pausar', role: 'confirm',
            handler: () => { void run(() => listingsApi.pause(l.id), 'Anúncio pausado. Ele não aparece mais nas buscas.'); } }],
        });
      case 'encerrar':
        return alert({
          header: 'Encerrar anúncio?',
          message: 'O anúncio sai das buscas e passa para “Expirado”. Os dados não são apagados e você pode renovar depois.',
          buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: 'Encerrar', role: 'destructive',
            handler: () => { void run(() => listingsApi.end(l.id), 'Anúncio encerrado.'); } }],
        });
      case 'remover': {
        const propertyId = propertyLinks.get(l.id);
        return alert({
          header: 'Remover imóvel?',
          message: propertyId
            ? 'O anúncio será encerrado e o imóvel removido da sua carteira. Esta ação não pode ser desfeita pelo app.'
            : 'O anúncio será encerrado. O cadastro do imóvel em si só pode ser removido pelo aparelho onde foi criado.',
          buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: 'Remover', role: 'destructive',
            handler: () => {
              void run(async () => {
                if (l.status !== 'EXPIRADO') await listingsApi.end(l.id);
                if (propertyId) await propertiesApi.remove(propertyId);
              }, propertyId ? 'Imóvel removido. O anúncio continua no histórico como “Expirado”.' : 'Anúncio encerrado.');
            } }],
        });
      }
    }
  }

  const photos = [...l.medias.filter((m) => m.tipo === 'FOTO')].sort((x, y) => Number(y.is_highlight) - Number(x.is_highlight));
  const videos = l.medias.filter((m) => m.tipo === 'VIDEO');
  const rooms = ROOM_TYPES.map((r) => ({ ...r, q: l.property_rooms.find((x) => x.tipo === r.value)?.quantidade ?? 0 })).filter((r) => r.q > 0);
  const feats = FEATURES.filter((f) => l.property_features?.[f.value]);
  // "Remover" de um expirado sem vínculo com o imóvel não teria efeito: não é oferecido.
  const actions = statusInfo(l.status).actions.filter((ac) => !(ac === 'remover' && l.status === 'EXPIRADO' && !propertyLinks.get(l.id)));
  const current = photos[Math.min(photo, Math.max(photos.length - 1, 0))];
  const money = (v: string | null, incl: boolean) => (incl ? 'Incluso no aluguel' : v && toNumber(v) > 0 ? formatBRL(v) : 'Não informado');

  return (
    <IonPage>
      <SubHeader title="Detalhes" back="/tabs/imoveis" />
      <OfflineBanner show={!online} cached />
      <IonContent>
        <div className="page-pad detail">
          {current ? (
            <>
              <div className="hero">
                <img src={current.url_optimized ?? current.thumbnail_url ?? ''} alt={current.is_highlight ? 'Foto de capa' : 'Foto do imóvel'} />
                {photos.length > 1 && (
                  <>
                    <button type="button" className="hero-nav prev" aria-label="Foto anterior" onClick={() => setPhoto((p) => (p - 1 + photos.length) % photos.length)}>
                      <IonIcon icon={chevronBack} />
                    </button>
                    <button type="button" className="hero-nav next" aria-label="Próxima foto" onClick={() => setPhoto((p) => (p + 1) % photos.length)}>
                      <IonIcon icon={chevronForward} />
                    </button>
                  </>
                )}
                <span className="hero-count">{photos.indexOf(current) + 1} / {photos.length}</span>
              </div>
              {photos.length > 1 && (
                <div className="thumbs" role="group" aria-label="Fotos do imóvel">
                  {photos.map((m, i) => (
                    <button key={m.id} type="button" className={i === photos.indexOf(current) ? 'active' : ''} aria-label={`Foto ${i + 1}`} onClick={() => setPhoto(i)}>
                      <img src={m.thumbnail_url ?? m.url_optimized ?? ''} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : <div className="hero hero-empty"><IonIcon icon={imageOutline} aria-hidden="true" /><span>Nenhuma foto enviada ainda</span></div>}
          {videos.length > 0 && <p className="muted"><IonIcon icon={videocamOutline} aria-hidden="true" /> {videos.length} vídeo(s) enviado(s)</p>}

          <section className="panel">
            <div className="panel-top">
              <h1>{titleOf(l)}</h1>
              <StatusChip status={l.status} />
            </div>
            {toNumber(l.aluguel) > 0
              ? <p className="big-price">R$ <strong>{formatBRL(l.aluguel).replace('R$ ', '')}</strong> <span>/mês</span></p>
              : <p className="muted">Aluguel não informado</p>}
            {l.negociavel && <p className="muted" style={{ margin: 0 }}>Valor negociável</p>}

            <p className="label">Descrição</p>
            <div className="boxed">{l.descricao ? <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{l.descricao}</p> : <p className="muted" style={{ margin: 0 }}>Sem descrição.</p>}</div>

            <p className="label">Localização</p>
            <div className="boxed">
              <p style={{ margin: 0 }}><IonIcon icon={locationOutline} aria-hidden="true" /> {a.logradouro ? `${a.logradouro}, ${a.numero || 's/n'}${a.complemento ? ` - ${a.complemento}` : ''}${a.bairro ? `, ${a.bairro}` : ''}` : 'Endereço não informado'}</p>
              <p className="muted" style={{ margin: '2px 0 0' }}>{[a.cidade && `${a.cidade} - ${a.estado}`, a.cep && `CEP ${maskCep(a.cep)}`].filter(Boolean).join(' · ')}</p>
              {a.referencia && <p className="muted" style={{ margin: '2px 0 0' }}>Referência: {a.referencia}</p>}
            </div>
          </section>

          <section className="panel">
            <h2 className="panel-title"><IonIcon icon={cashOutline} aria-hidden="true" /> Detalhes &amp; custos</h2>
            <div className="cost-row"><span>Aluguel</span><strong>{toNumber(l.aluguel) > 0 ? formatBRL(l.aluguel) : 'Não informado'}</strong></div>
            <div className="cost-row"><span>Condomínio</span><strong>{money(l.condominio_valor, l.condominio_incluido)}</strong></div>
            <div className="cost-row"><span>IPTU</span><strong>{money(l.iptu_valor, l.iptu_incluido)}</strong></div>
            <div className="cost-row"><span>Garantia exigida</span><strong className="accent">{labelOf(GARANTIAS, l.garantia)}</strong></div>
            {l.outras_taxas && <><p className="label">Outras taxas</p><div className="boxed">{l.outras_taxas}</div></>}
            {l.extra_info && <><p className="label">Regras e observações</p><div className="boxed" style={{ whiteSpace: 'pre-wrap' }}>{l.extra_info}</div></>}
          </section>

          <section className="panel">
            <h2 className="panel-title"><IonIcon icon={homeOutline} aria-hidden="true" /> Informações do imóvel</h2>
            <div className="cost-row"><span>Tipo</span><strong>{labelOf(PROPERTY_TYPES, a.tipo)}</strong></div>
            <div className="cost-row"><span>Área</span><strong>{toNumber(a.area_m2) > 0 ? `${toNumber(a.area_m2)} m²` : 'Não informada'}</strong></div>
            {rooms.map((r) => <div key={r.value} className="cost-row"><span>{r.label}</span><strong>{r.q}</strong></div>)}
            {feats.length > 0 && <div className="feature-tags">{feats.map((f) => <span key={f.value}>{f.label}</span>)}</div>}
          </section>

          <section className="panel">
            <h2 className="panel-title"><IonIcon icon={statsChartOutline} aria-hidden="true" /> Situação do anúncio</h2>
            <div className="cost-row"><span>Situação</span><strong>{statusInfo(l.status).label}</strong></div>
            {l.published_at && <div className="cost-row"><span>Publicado em</span><strong>{formatDate(l.published_at)}</strong></div>}
            {l.expires_at && <div className="cost-row"><span>Válido até</span><strong>{formatDate(l.expires_at)}</strong></div>}
            <div className="stat-boxes">
              <span><IonIcon icon={eyeOutline} aria-hidden="true" />{l.views_count} visualizações</span>
              <span><IonIcon icon={heartOutline} aria-hidden="true" />{l.favorites_count} favoritos</span>
            </div>
            {actions.length === 0 && <p className="muted">Nenhuma ação disponível para anúncios nesta situação.</p>}
            <div className="stack" style={{ marginTop: 12 }}>
              {actions.map((ac) => (
                <IonButton key={ac} expand="block" disabled={busy || !online}
                  fill={ac === 'encerrar' || ac === 'remover' ? 'outline' : 'solid'}
                  color={ac === 'encerrar' || ac === 'remover' ? 'danger' : 'primary'} onClick={() => act(ac)}>
                  {ACTION_LABEL[ac]}
                </IonButton>
              ))}
            </div>
            {!online && <p className="muted">{OFFLINE_ACTION_HINT}</p>}
          </section>
        </div>
      </IonContent>
    </IonPage>
  );
}
