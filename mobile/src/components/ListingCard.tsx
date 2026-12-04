import { IonIcon } from '@ionic/react';
import { barChartOutline, chevronForward, createOutline, eyeOutline, heartOutline, imageOutline } from 'ionicons/icons';
import type { Listing } from '../api/types';
import { formatBRL, shortAddress, toNumber } from '../domain/formatters';
import { statusInfo } from '../domain/listingStatus';
import { StatusChip } from './StatusChip';

export function coverOf(l: Listing): string | null {
  const photos = l.medias.filter((m) => m.tipo === 'FOTO');
  const p = photos.find((m) => m.is_highlight) ?? photos[0];
  return p ? p.thumbnail_url ?? p.url_optimized : null;
}

export const titleOf = (l: Listing) => l.titulo?.trim() || 'Sem título';

interface Props {
  listing: Listing;
  onOpen: () => void;
  /** Só na Início (D-08): ações "Editar" e "Ver detalhes". Na lista completa o card inteiro é o alvo. */
  onEdit?: () => void;
  /** Lista completa: visualizações e favoritos (como "Meus Anúncios" do site). Mensagens não existem na API (D-06). */
  showStats?: boolean;
}

export function ListingCard({ listing: l, onOpen, onEdit, showStats }: Props) {
  const cover = coverOf(l);
  const price = toNumber(l.aluguel) > 0 ? `${formatBRL(l.aluguel)}/mês` : null;
  const a11y = [titleOf(l), statusInfo(l.status).label, price ?? 'sem preço definido'].join(', ');
  const canEdit = statusInfo(l.status).actions.some((a) => a === 'editar' || a === 'continuar');
  return (
    <div className="lcard">
      <button type="button" className="lcard-main" onClick={onOpen} aria-label={a11y}>
        {cover
          ? <img className="lcard-thumb" src={cover} alt="" loading="lazy" />
          : <div className="lcard-thumb lcard-thumb-empty"><IonIcon icon={imageOutline} aria-hidden="true" /></div>}
        <div className="lcard-info">
          <h3>{titleOf(l)}</h3>
          <StatusChip status={l.status} />
          <p className="lcard-price">{price ?? shortAddress(l.property_address)}</p>
        </div>
        <IonIcon className="lcard-chevron" icon={chevronForward} aria-hidden="true" />
      </button>
      {showStats && l.status !== 'RASCUNHO' && (
        <div className="lcard-stats">
          <span><IonIcon icon={eyeOutline} aria-hidden="true" />{l.views_count} {l.views_count === 1 ? 'visualização' : 'visualizações'}</span>
          <span><IonIcon icon={heartOutline} aria-hidden="true" />{l.favorites_count} {l.favorites_count === 1 ? 'favorito' : 'favoritos'}</span>
        </div>
      )}
      {onEdit && (
        <div className="lcard-actions">
          {canEdit ? (
            <button type="button" onClick={onEdit}>
              <IonIcon icon={createOutline} aria-hidden="true" />{l.status === 'RASCUNHO' ? 'Continuar cadastro' : 'Editar'}
            </button>
          ) : <span />}
          <button type="button" onClick={onOpen}>
            <IonIcon icon={barChartOutline} aria-hidden="true" />Ver detalhes
          </button>
        </div>
      )}
    </div>
  );
}
