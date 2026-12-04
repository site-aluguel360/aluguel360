import { IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonIcon, IonPage, IonProgressBar, IonSpinner, IonTitle, IonToolbar, useIonAlert, useIonRouter, useIonToast } from '@ionic/react';
import { checkmarkCircle } from 'ionicons/icons';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { ApiError, messageOf } from '../../api/errors';
import { listingsApi, mediaApi, propertiesApi } from '../../api/services';
import type { ListingStatus, Media } from '../../api/types';
import { ErrorState, OfflineBanner } from '../../components/States';
import { firstPendingStep, missingForPublish } from '../../domain/completeness';
import { parseBRL } from '../../domain/formatters';
import { requiredPhotoSlots } from '../../domain/photoSlots';
import { isCep, isUF } from '../../domain/validators';
import { OFFLINE_ACTION_HINT, useOnline } from '../../hooks/useOnline';
import { listingsStore } from '../../state/listingsStore';
import { propertyLinks } from '../../state/propertyLinks';
import { emptyForm, formFromListing, listingPayload, propertyPayload, type WizardForm } from '../../state/wizardForm';
import { PhotoStep } from './PhotoStep';
import { Intro, Review, STEP_TITLES, StepBasic, StepFeatures, StepLocation, StepText, StepValues } from './Steps';

const LAST = 7;

/** Envia só os campos alterados desde o último salvamento. */
function diff<T extends object>(now: T, before: T): Partial<T> {
  const out: Partial<T> = {};
  for (const k of Object.keys(now) as (keyof T)[]) {
    if (JSON.stringify(now[k]) !== JSON.stringify(before[k])) out[k] = now[k];
  }
  return out;
}

async function loadListingMedia(listingId: string): Promise<Media[]> {
  const all: Media[] = [];
  let next: string | null = null;
  for (let i = 0; i < 5; i++) { // máx. 55 mídias por usuário (50 fotos + 5 vídeos) → no máximo 2 páginas
    const page = await mediaApi.list(next);
    all.push(...page.results);
    if (!page.next) break;
    next = page.next;
  }
  return all.filter((m) => m.listing === listingId);
}

/**
 * Cadastro e edição guiados (Imóvel e Anúncio separados — V.1).
 * Rascunho vive no servidor: o imóvel e o anúncio nascem ao concluir a etapa 1 (V.5).
 * Publicar só depois de validação local + confirmação (V.6).
 */
export default function Wizard() {
  const { id } = useParams<{ id?: string }>();
  const location = useLocation();
  const router = useIonRouter();
  const online = useOnline();
  const [alert] = useIonAlert();
  const [toast] = useIonToast();

  const [loading, setLoading] = useState(!!id);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState<WizardForm>(emptyForm);
  const saved = useRef<WizardForm>(emptyForm());
  const [ids, setIds] = useState<{ listing: string | null; property: string | null }>({
    listing: id ?? null, property: id ? propertyLinks.get(id) : null,
  });
  const [status, setStatus] = useState<ListingStatus>('RASCUNHO');
  const [step, setStep] = useState(0);
  const [media, setMedia] = useState<Media[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [published, setPublished] = useState(false);

  const isNew = !id;
  // Sem o id do imóvel (F-02/BR-01), os dados do imóvel ficam somente leitura.
  const propertyEditable = isNew || !!ids.property;

  const loadSeq = useRef(0);
  const load = useCallback(async () => {
    if (!id) return;
    const seq = ++loadSeq.current; // ignora respostas de carregamentos anteriores
    setLoading(true); setLoadError('');
    try {
      await listingsStore.ensureLoaded();
      const l = listingsStore.find(id);
      if (seq !== loadSeq.current) return;
      if (!l) { setLoadError('Este anúncio não está mais disponível.'); return; }
      const f = formFromListing(l);
      const m = await loadListingMedia(id);
      if (seq !== loadSeq.current) return;
      setForm(f); saved.current = f; setStatus(l.status); setMedia(m);
      const slots = requiredPhotoSlots(f.tipo, f.rooms);
      const filled = new Set(m.filter((x) => x.tipo === 'FOTO').map((x) => x.nome));
      const requested = Number(new URLSearchParams(location.search).get('etapa'));
      setStep(requested >= 1 && requested <= LAST ? requested
        : l.status === 'RASCUNHO' ? firstPendingStep(missingForPublish(f, filled, slots)) : LAST);
    } catch (e) { if (seq === loadSeq.current) setLoadError(messageOf(e)); }
    finally { if (seq === loadSeq.current) setLoading(false); }
  }, [id, location.search]);

  useEffect(() => { void load(); }, [load]);

  const set = useCallback(<K extends keyof WizardForm>(k: K, v: WizardForm[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => { const { [k as string]: _omit, ...rest } = e; return rest; });
  }, []);

  const slots = useMemo(() => requiredPhotoSlots(form.tipo, form.rooms), [form.tipo, form.rooms]);
  const filledSlots = useMemo(() => new Set(media.filter((m) => m.tipo === 'FOTO').map((m) => m.nome)), [media]);
  const missing = useMemo(() => missingForPublish(form, filledSlots, slots), [form, filledSlots, slots]);
  const missingPhotos = slots.filter((s) => !filledSlots.has(s)).length;

  function validate(n: number): Record<string, string> {
    const e: Record<string, string> = {};
    if (n === 1 && propertyEditable && !(form.area_m2 > 0)) e.area_m2 = 'Informe a área em m² (maior que zero).';
    if (n === 3 && propertyEditable) {
      if (!isCep(form.cep)) e.cep = 'CEP deve ter 8 números.';
      if (!form.logradouro.trim()) e.logradouro = 'Informe a rua.';
      if (!form.numero.trim()) e.numero = 'Informe o número (use "s/n" se não houver).';
      if (!form.bairro.trim()) e.bairro = 'Informe o bairro.';
      if (!form.cidade.trim()) e.cidade = 'Informe a cidade.';
      if (!isUF(form.estado)) e.estado = 'Escolha o estado.';
    }
    if (n === 4 && missingPhotos > 0) e.photos = `Faltam ${missingPhotos} foto(s) obrigatória(s).`;
    if (n === 5 && !(Number(parseBRL(form.aluguel) ?? 0) > 0)) e.aluguel = 'Informe o valor do aluguel.';
    if (n === 6) {
      if (!form.titulo.trim()) e.titulo = 'Escreva um título para o anúncio.';
      if (!form.descricao.trim()) e.descricao = 'Escreva uma descrição.';
    }
    return e;
  }

  /** Salva no servidor o que a etapa alterou. Retorna false se falhou. */
  async function saveStep(n: number): Promise<boolean> {
    try {
      if (n >= 1 && n <= 3) {
        if (!ids.listing) {
          // Nasce o rascunho: imóvel e anúncio (RASCUNHO). Idempotente: só cria se ainda não há ids.
          const prop = await propertiesApi.create({ ...propertyPayload(form, 1), ...propertyPayload(form, 2), ...propertyPayload(form, 3) });
          const listing = await listingsApi.create({ property: prop.id });
          propertyLinks.set(listing.id, prop.id);
          setIds({ listing: listing.id, property: prop.id });
          saved.current = { ...form };
          return true;
        }
        if (!propertyEditable) return true;
        const body = diff(propertyPayload(form, n as 1 | 2 | 3), propertyPayload(saved.current, n as 1 | 2 | 3));
        if (Object.keys(body).length) {
          if ('rooms' in body) body.rooms = propertyPayload(form, 2).rooms; // rooms sempre completo
          await propertiesApi.update(ids.property!, body);
          saved.current = { ...saved.current, ...pick(form, n) };
        }
      }
      if ((n === 5 || n === 6) && ids.listing) {
        const body = diff(listingPayload(form, n), listingPayload(saved.current, n));
        if (Object.keys(body).length) {
          await listingsApi.update(ids.listing, body);
          saved.current = { ...saved.current, ...pick(form, n) };
        }
      }
      return true;
    } catch (e) {
      if (e instanceof ApiError && Object.keys(e.fieldErrors).length) setErrors(e.fieldErrors);
      setFormError(messageOf(e));
      return false;
    }
  }

  async function next() {
    if (saving || uploading) return;
    setFormError('');
    if (step === 0) { setStep(1); return; }
    const e = validate(step);
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    const ok = await saveStep(step);
    setSaving(false);
    if (ok) setStep((s) => Math.min(LAST, s + 1));
  }

  function back() {
    if (uploading) return;
    setErrors({}); setFormError('');
    setStep((s) => Math.max(isNew ? 0 : 1, s - 1));
  }

  async function leave(message?: string) {
    void listingsStore.refresh();
    if (message) void toast({ message, duration: 3500 });
    if (router.canGoBack()) router.goBack(); else router.push('/tabs/inicio', 'root', 'replace');
  }

  function exit() {
    const dirty = step >= 1 && step !== 4 && step !== LAST && Object.keys(stepDiff(step)).length > 0;
    if (uploading) {
      return alert({ header: 'Há fotos sendo enviadas', message: 'Aguarde o envio terminar ou cancele os envios antes de sair.', buttons: ['Entendi'] });
    }
    if (!dirty) return leave(ids.listing && status === 'RASCUNHO' ? 'Rascunho salvo. Continue depois em “Meus imóveis”.' : undefined);
    return alert({
      header: 'Salvar antes de sair?',
      message: 'Você alterou dados desta etapa que ainda não foram salvos.',
      buttons: [
        { text: 'Continuar editando', role: 'cancel' },
        { text: 'Sair sem salvar', role: 'destructive', handler: () => { void leave(); } },
        { text: 'Salvar e sair', role: 'confirm', handler: () => {
          setSaving(true);
          void saveStep(step).then((ok) => { setSaving(false); if (ok) void leave('Rascunho salvo. Continue depois em “Meus imóveis”.'); });
        } },
      ],
    });
  }

  function stepDiff(n: number): object {
    if (!ids.listing) return n === 1 ? { new: true } : {};
    if (n >= 1 && n <= 3) return propertyEditable ? diff(propertyPayload(form, n as 1 | 2 | 3), propertyPayload(saved.current, n as 1 | 2 | 3)) : {};
    if (n === 5 || n === 6) return diff(listingPayload(form, n), listingPayload(saved.current, n));
    return {};
  }

  const publishLabel = status === 'PAUSADO' ? 'Reativar anúncio' : status === 'EXPIRADO' ? 'Renovar anúncio' : 'Publicar anúncio';
  const canPublish = status !== 'PUBLICADO' && status !== 'ALUGADO';

  function publish() {
    if (!ids.listing || missing.length || saving) return;
    alert({
      header: `${publishLabel}?`,
      message: 'O anúncio fica visível para interessados imediatamente, por 90 dias. Você pode pausar quando quiser.',
      buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: publishLabel, role: 'confirm', handler: () => {
        setSaving(true); setFormError('');
        listingsApi.publish(ids.listing!)
          .then(() => { setPublished(true); setStatus('PUBLICADO'); void listingsStore.refresh(); })
          .catch((e) => setFormError(`${messageOf(e)} O anúncio continua sem publicar.`))
          .finally(() => setSaving(false));
      } }],
    });
  }

  // ----- Render -----
  const header = (
    <IonHeader>
      <IonToolbar>
        <IonButtons slot="start"><IonButton onClick={exit} disabled={saving}>Fechar</IonButton></IonButtons>
        <IonTitle>{isNew ? 'Cadastrar imóvel' : status === 'RASCUNHO' ? 'Continuar cadastro' : 'Editar anúncio'}</IonTitle>
      </IonToolbar>
      {step >= 1 && !published && <IonProgressBar value={step / LAST} />}
    </IonHeader>
  );

  if (loading || loadError) {
    return (
      <IonPage>{header}<IonContent>
        {loading ? <div className="state"><IonSpinner aria-label="Carregando" /></div> : <ErrorState message={loadError} onRetry={load} />}
      </IonContent></IonPage>
    );
  }

  if (status === 'ALUGADO') {
    return <IonPage>{header}<IonContent className="ion-padding"><p>Anúncios marcados como alugados não podem ser alterados pelo app.</p></IonContent></IonPage>;
  }

  if (published) {
    return (
      <IonPage>
        <IonContent className="ion-padding">
          <div className="state" style={{ marginTop: '15vh' }}>
            <IonIcon icon={checkmarkCircle} style={{ color: 'var(--a-action)', fontSize: 64 }} aria-hidden="true" />
            <p className="title-xl">Anúncio publicado!</p>
            <p>✓ Imóvel cadastrado<br />✓ Anúncio publicado e visível para interessados</p>
            <p className="muted">Ele fica no ar por 90 dias. Você pode pausar ou editar quando quiser.</p>
            <div className="stack">
              <IonButton expand="block" onClick={() => router.push(`/anuncio/${ids.listing}`, 'root', 'replace')}>Ver anúncio</IonButton>
              <IonButton expand="block" fill="outline" onClick={() => router.push('/tabs/inicio', 'root', 'replace')}>Ir para o início</IonButton>
            </div>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  const stepProps = { form, set, errors };
  return (
    <IonPage>
      {header}
      <OfflineBanner show={!online} />
      <IonContent className="ion-padding">
        {step >= 1 && <p className="muted" style={{ margin: 0 }}>Etapa {step} de {LAST}</p>}
        <p className="title-xl" style={{ marginBottom: 16 }}>{STEP_TITLES[step]}</p>
        {status === 'PUBLICADO' && <div className="attention" role="note" style={{ marginBottom: 16 }}>Este anúncio está publicado: as alterações aparecem para os interessados imediatamente.</div>}
        {!propertyEditable && step >= 1 && step <= 3 && (
          <div className="attention" role="note" style={{ marginBottom: 16 }}>
            Os dados do imóvel deste anúncio não podem ser alterados por este aparelho, porque o cadastro foi feito em outro lugar. Os dados do anúncio, fotos e valores podem ser editados normalmente.
          </div>
        )}
        {step === 0 && <Intro />}
        {step === 1 && <StepBasic {...stepProps} readOnly={!propertyEditable} />}
        {step === 2 && <StepFeatures {...stepProps} readOnly={!propertyEditable} />}
        {step === 3 && <StepLocation {...stepProps} readOnly={!propertyEditable} />}
        {step === 4 && ids.listing && (
          <PhotoStep ids={{ listing: ids.listing, property: ids.property }} requiredSlots={slots} media={media} setMedia={setMedia}
            onBusyChange={setUploading} online={online} error={errors.photos} />
        )}
        {step === 5 && <StepValues {...stepProps} />}
        {step === 6 && <StepText {...stepProps} />}
        {step === LAST && (
          <Review form={form} missing={canPublish ? missing : []} goTo={(n) => { setErrors({}); setStep(n); }} propertyEditable={propertyEditable}
            photosInfo={`${slots.length - missingPhotos} de ${slots.length} fotos obrigatórias · ${media.filter((m) => m.tipo === 'VIDEO').length ? 'com vídeo' : 'sem vídeo'}`} />
        )}
        {formError && <div className="error-box" role="alert" style={{ marginTop: 16 }}>{formError}</div>}
      </IonContent>
      <IonFooter>
        <div className="footer-actions stack">
          {step < LAST ? (
            <div style={{ display: 'flex', gap: 8 }}>
              {step > (isNew ? 0 : 1) && <IonButton fill="outline" onClick={back} disabled={saving || uploading} style={{ flex: 1 }}>Voltar</IonButton>}
              <IonButton onClick={next} disabled={saving || uploading || (!online && step !== 0)} style={{ flex: 2 }}>
                {saving ? 'Salvando…' : uploading ? 'Enviando fotos…' : step === 0 ? 'Começar' : 'Continuar'}
              </IonButton>
            </div>
          ) : (
            <>
              {canPublish && (
                <IonButton expand="block" onClick={publish} disabled={saving || missing.length > 0 || !online}>
                  {saving ? 'Publicando…' : publishLabel}
                </IonButton>
              )}
              <IonButton expand="block" fill="outline" disabled={saving}
                onClick={() => leave(status === 'RASCUNHO' ? 'Rascunho salvo. Continue depois em “Meus imóveis”.' : 'Alterações salvas.')}>
                {status === 'RASCUNHO' ? 'Salvar como rascunho e sair' : 'Concluir'}
              </IonButton>
            </>
          )}
          {!online && step !== 0 && <p className="muted" style={{ margin: 0 }}>{OFFLINE_ACTION_HINT}</p>}
        </div>
      </IonFooter>
    </IonPage>
  );
}

/** Campos do formulário que pertencem a cada etapa (para atualizar a cópia "salva"). */
function pick(f: WizardForm, n: number): Partial<WizardForm> {
  const keys: Record<number, (keyof WizardForm)[]> = {
    1: ['tipo', 'area_m2'], 2: ['rooms', 'features'],
    3: ['cep', 'logradouro', 'numero', 'bairro', 'cidade', 'estado', 'complemento', 'referencia'],
    5: ['aluguel', 'negociavel', 'condominio_valor', 'condominio_incluido', 'iptu_valor', 'iptu_incluido', 'outras_taxas', 'garantia'],
    6: ['titulo', 'descricao', 'extra_info'],
  };
  return Object.fromEntries((keys[n] ?? []).map((k) => [k, f[k]])) as Partial<WizardForm>;
}
