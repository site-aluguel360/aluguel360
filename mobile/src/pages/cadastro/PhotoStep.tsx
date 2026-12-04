import { IonButton, IonIcon, IonProgressBar, useIonAlert } from '@ionic/react';
import { cameraOutline, videocamOutline } from 'ionicons/icons';
import { useEffect, useRef, useState } from 'react';
import { ApiError, messageOf } from '../../api/errors';
import { mediaApi } from '../../api/services';
import type { Media } from '../../api/types';
import { FieldError } from '../../components/States';
import { checkFile, MAX_PHOTOS_PER_USER, MAX_VIDEOS_PER_USER, pickFile, preparePhoto } from '../../domain/media';
import { COVER_SLOT, VIDEO_SLOT } from '../../domain/photoSlots';

const EXTRA_SLOT = 'Foto extra';

interface QueueItem {
  key: string;
  slot: string;
  tipo: 'FOTO' | 'VIDEO';
  blob: Blob;
  name: string;
  preview: string | null;
  replaceId: string | null;
  status: 'fila' | 'enviando' | 'falhou';
  progress: number;
  error?: string;
  ctrl?: AbortController;
}

interface Props {
  ids: { listing: string; property: string | null };
  requiredSlots: string[];
  media: Media[];
  setMedia: (fn: (m: Media[]) => Media[]) => void;
  onBusyChange: (busy: boolean) => void;
  online: boolean;
  error?: string;
}

const uploadMessage = (e: unknown) =>
  e instanceof ApiError && e.status === 429
    ? 'Limite de 30 envios por hora atingido. Tente de novo mais tarde; o que já foi enviado está salvo.'
    : messageOf(e);

/**
 * Fotos e vídeo. Fila sequencial (um arquivo por vez), progresso por arquivo, repetir/cancelar.
 * A foto vai com `nome` = rótulo do slot (convenção D-05); a capa recebe set_highlight após o envio.
 * Substituir: a foto antiga só é apagada depois que a nova foi enviada com sucesso.
 */
export function PhotoStep({ ids, requiredSlots, media, setMedia, onBusyChange, online, error }: Props) {
  const [alert] = useIonAlert();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [quota, setQuota] = useState<{ fotos: number; videos: number } | null>(null);
  const [notice, setNotice] = useState('');
  const running = useRef(false);

  const photos = media.filter((m) => m.tipo === 'FOTO');
  const bySlot = new Map<string, Media>();
  for (const m of [...photos].sort((a, b) => a.created_at.localeCompare(b.created_at))) bySlot.set(m.nome, m);
  const extras = photos.filter((m) => !requiredSlots.includes(m.nome));
  const video = media.find((m) => m.tipo === 'VIDEO') ?? null;
  const filled = requiredSlots.filter((s) => bySlot.has(s)).length;

  // Pré-checagem dos limites da conta (por usuário, não por anúncio — F-11).
  useEffect(() => {
    mediaApi.quota().then((q) => setQuota({ fotos: q.fotos_count, videos: q.videos_count })).catch(() => setQuota(null));
  }, []);

  useEffect(() => { onBusyChange(queue.length > 0); }, [queue.length, onBusyChange]);

  // Processa a fila: um envio por vez.
  useEffect(() => {
    if (running.current || !online) return;
    const item = queue.find((q) => q.status === 'fila');
    if (!item) return;
    running.current = true;
    const ctrl = new AbortController();
    const update = (patch: Partial<QueueItem>) => setQueue((q) => q.map((x) => (x.key === item.key ? { ...x, ...patch } : x)));
    update({ status: 'enviando', progress: 0, ctrl, error: undefined });

    mediaApi.upload(item.blob, item.name, item.tipo, ids, item.slot, (p) => update({ progress: p }), ctrl.signal)
      .then(async (created) => {
        let warn = '';
        if (item.slot === COVER_SLOT) {
          try { const h = await mediaApi.setHighlight(created.id); created = { ...created, ...h }; }
          catch { warn = 'A foto foi enviada, mas não conseguimos marcá-la como capa. Tente substituí-la de novo.'; }
        }
        if (item.replaceId) {
          try { await mediaApi.remove(item.replaceId); }
          catch { warn = 'A nova foto foi enviada, mas a antiga não pôde ser apagada. Remova-a depois em “Outras fotos”.'; }
        }
        setMedia((m) => [
          ...m.filter((x) => x.id !== item.replaceId).map((x) => (item.slot === COVER_SLOT && x.tipo === 'FOTO' ? { ...x, is_highlight: false } : x)),
          created,
        ]);
        setQuota((q) => q && (item.tipo === 'FOTO' ? { ...q, fotos: q.fotos + 1 - (item.replaceId ? 1 : 0) } : { ...q, videos: q.videos + 1 - (item.replaceId ? 1 : 0) }));
        if (warn) setNotice(warn);
        setQueue((q) => q.filter((x) => x.key !== item.key));
        if (item.preview) URL.revokeObjectURL(item.preview);
      })
      .catch((e) => {
        if (e instanceof ApiError && e.kind === 'canceled') {
          setQueue((q) => q.filter((x) => x.key !== item.key));
          if (item.preview) URL.revokeObjectURL(item.preview);
        } else update({ status: 'falhou', error: uploadMessage(e), ctrl: undefined });
      })
      .finally(() => { running.current = false; setQueue((q) => [...q]); });
  }, [queue, online, ids, setMedia]);

  async function add(slot: string, tipo: 'FOTO' | 'VIDEO', replaceId: string | null = null) {
    setNotice('');
    const queuedOfKind = queue.filter((q) => q.tipo === tipo && !q.replaceId).length;
    if (quota && !replaceId) {
      const used = tipo === 'FOTO' ? quota.fotos : quota.videos;
      const max = tipo === 'FOTO' ? MAX_PHOTOS_PER_USER : MAX_VIDEOS_PER_USER;
      if (used + queuedOfKind >= max) {
        setNotice(tipo === 'FOTO'
          ? `Sua conta atingiu o limite de ${max} fotos (somando todos os anúncios). Remova fotos que não usa para enviar novas.`
          : `Sua conta atingiu o limite de ${max} vídeos. Remova um vídeo para enviar outro.`);
        return;
      }
    }
    const file = await pickFile(tipo === 'FOTO' ? 'image/jpeg,image/png,image/webp,image/heic,image/heif' : 'video/mp4,video/quicktime');
    if (!file) return;
    const invalid = checkFile(file, tipo);
    if (invalid) { setNotice(invalid); return; }
    const prepared = tipo === 'FOTO' ? await preparePhoto(file) : { blob: file as Blob, name: file.name || 'video.mp4' };
    const again = checkFile({ name: prepared.name, type: prepared.blob.type || file.type, size: prepared.blob.size }, tipo);
    if (again) { setNotice(again); return; }
    setQueue((q) => [...q, {
      key: `${Date.now()}-${Math.random()}`, slot, tipo, blob: prepared.blob, name: prepared.name,
      preview: tipo === 'FOTO' ? URL.createObjectURL(prepared.blob) : null, replaceId, status: 'fila', progress: 0,
    }]);
  }

  const removeMedia = (m: Media) => alert({
    header: 'Remover esta mídia?',
    message: 'O arquivo será apagado do anúncio.',
    buttons: [{ text: 'Cancelar', role: 'cancel' }, {
      text: 'Remover', role: 'destructive', handler: () => {
        mediaApi.remove(m.id)
          .then(() => { setMedia((x) => x.filter((i) => i.id !== m.id)); setQuota((q) => q && (m.tipo === 'FOTO' ? { ...q, fotos: q.fotos - 1 } : { ...q, videos: q.videos - 1 })); })
          .catch((e) => setNotice(messageOf(e)));
      },
    }],
  });

  const cancel = (item: QueueItem) => {
    if (item.status === 'enviando') item.ctrl?.abort();
    else { setQueue((q) => q.filter((x) => x.key !== item.key)); if (item.preview) URL.revokeObjectURL(item.preview); }
  };
  const retry = (item: QueueItem) => setQueue((q) => q.map((x) => (x.key === item.key ? { ...x, status: 'fila', error: undefined } : x)));

  function renderQueued(item: QueueItem) {
    return (
      <div>
        {item.preview && <img src={item.preview} alt="" />}
        {item.status === 'fila' && <p className="progress-text">Na fila…</p>}
        {item.status === 'enviando' && <><IonProgressBar value={item.progress} /><p className="progress-text">Enviando {Math.round(item.progress * 100)}%</p></>}
        {item.status === 'falhou' && <p className="field-error">Falhou: {item.error}</p>}
        <div style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
          {item.status === 'falhou' && <IonButton size="small" className="small-action" onClick={() => retry(item)} disabled={!online}>Repetir</IonButton>}
          <IonButton size="small" className="small-action" fill="clear" onClick={() => cancel(item)}>Cancelar</IonButton>
        </div>
      </div>
    );
  }

  function slotCard(slot: string, current: Media | null, tipo: 'FOTO' | 'VIDEO', optional = false) {
    const queued = queue.find((q) => q.slot === slot && (tipo === 'VIDEO' || slot !== EXTRA_SLOT));
    return (
      <div key={slot} className={`slot ${current ? 'filled' : ''}`}>
        <p className="label">{slot}{optional ? ' (opcional)' : ''}{slot === COVER_SLOT ? ' ★' : ''}</p>
        {queued ? renderQueued(queued) : current ? (
          <>
            {tipo === 'FOTO'
              ? <img src={current.thumbnail_url ?? current.url} alt={`Foto: ${slot}`} />
              : <p className="progress-text"><IonIcon icon={videocamOutline} aria-hidden="true" /> Vídeo enviado</p>}
            <div style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
              <IonButton size="small" className="small-action" fill="outline" disabled={!online} onClick={() => add(slot, tipo, current.id)}>Trocar</IonButton>
              {(optional || tipo === 'VIDEO') && <IonButton size="small" className="small-action" fill="clear" color="danger" disabled={!online} onClick={() => removeMedia(current)}>Remover</IonButton>}
            </div>
          </>
        ) : (
          <IonButton expand="block" fill="clear" disabled={!online} onClick={() => add(slot, tipo)} aria-label={`Adicionar ${tipo === 'FOTO' ? 'foto' : 'vídeo'}: ${slot}`}>
            <IonIcon slot="start" icon={tipo === 'FOTO' ? cameraOutline : videocamOutline} aria-hidden="true" />Adicionar
          </IonButton>
        )}
      </div>
    );
  }

  const extraQueue = queue.filter((q) => q.slot === EXTRA_SLOT);

  return (
    <div className="stack">
      <p><strong>{filled} de {requiredSlots.length}</strong> fotos obrigatórias enviadas.</p>
      <p className="muted">
        Fotos na horizontal, com boa luz e o cômodo inteiro aparecendo. A <strong>Capa</strong> é a primeira foto que os interessados veem.
        Fotos ainda não enviadas se perdem se você fechar o app.
      </p>
      {quota && <p className="muted">Sua conta usa {quota.fotos} de {MAX_PHOTOS_PER_USER} fotos e {quota.videos} de {MAX_VIDEOS_PER_USER} vídeos (somando todos os anúncios).</p>}
      {notice && <div className="attention" role="alert">{notice}</div>}
      <FieldError msg={error} />

      <div className="slots">{requiredSlots.map((s) => slotCard(s, bySlot.get(s) ?? null, 'FOTO'))}</div>

      <p className="section-title">Vídeo do imóvel (opcional)</p>
      <p className="muted">MP4 ou MOV, até 100 MB. Prefira vídeos curtos, de até 1 minuto, e use Wi-Fi para enviar.</p>
      <div className="slots">{slotCard(VIDEO_SLOT, video, 'VIDEO', true)}</div>

      <p className="section-title">Outras fotos (opcional)</p>
      {extras.length > 0 && (
        <div className="slots">
          {extras.map((m) => (
            <div key={m.id} className="slot filled">
              <img src={m.thumbnail_url ?? m.url} alt={m.nome || 'Foto extra'} />
              <IonButton size="small" className="small-action" fill="clear" color="danger" disabled={!online} onClick={() => removeMedia(m)}>Remover</IonButton>
            </div>
          ))}
        </div>
      )}
      {extraQueue.map((q) => <div key={q.key} className="slot">{renderQueued(q)}</div>)}
      <IonButton fill="outline" expand="block" disabled={!online} onClick={() => add(EXTRA_SLOT, 'FOTO')}>Adicionar outra foto</IonButton>
    </div>
  );
}
