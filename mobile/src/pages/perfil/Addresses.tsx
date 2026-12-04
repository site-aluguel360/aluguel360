import { IonButton, IonButtons, IonCheckbox, IonContent, IonHeader, IonIcon, IonInput, IonItem, IonList, IonModal, IonPage, IonSelect, IonSelectOption, IonTitle, IonToolbar, useIonAlert, useIonToast } from '@ionic/react';
import { add, createOutline, locationOutline, trashOutline } from 'ionicons/icons';
import { useState } from 'react';
import { ApiError, messageOf } from '../../api/errors';
import { lookupCep, usersApi } from '../../api/services';
import type { Address, AddressInput } from '../../api/types';
import { useSession } from '../../auth/SessionContext';
import { PageTitle } from '../../components/BrandHeader';
import { EmptyState, FieldError } from '../../components/States';
import { SubHeader } from '../../components/SubHeader';
import { maskCep, onlyDigits } from '../../domain/formatters';
import { UFS } from '../../domain/labels';
import { isCep } from '../../domain/validators';
import { useOnline } from '../../hooks/useOnline';

const blank: AddressInput = { cep: '', logradouro: '', numero: '', bairro: '', cidade: '', estado: '', complemento: '', is_primary: false };

/** Endereços vêm em GET /users/me/ (sem chamada extra); depois de cada mudança o perfil é recarregado. */
export default function Addresses() {
  const { user, setUser } = useSession();
  const online = useOnline();
  const [alert] = useIonAlert();
  const [toast] = useIonToast();
  const [editing, setEditing] = useState<{ id: string | null; data: AddressInput } | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const list = user?.addresses ?? [];

  const reloadMe = async () => setUser(await usersApi.me());

  async function save() {
    if (!editing || saving) return;
    const d = editing.data;
    const errs: Record<string, string> = {};
    if (!isCep(d.cep)) errs.cep = 'CEP deve ter 8 números.';
    if (!d.logradouro.trim()) errs.logradouro = 'Informe a rua.';
    if (!d.numero.trim()) errs.numero = 'Informe o número.';
    if (!d.bairro.trim()) errs.bairro = 'Informe o bairro.';
    if (!d.cidade.trim()) errs.cidade = 'Informe a cidade.';
    if (!UFS.includes(d.estado)) errs.estado = 'Escolha o estado.';
    setErr(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const body = { ...d, cep: onlyDigits(d.cep) };
      if (editing.id) await usersApi.updateAddress(editing.id, body); else await usersApi.createAddress(body);
      await reloadMe();
      setEditing(null);
      void toast({ message: 'Endereço salvo.', duration: 2500 });
    } catch (e) {
      setErr({ ...(e instanceof ApiError ? e.fieldErrors : {}), form: messageOf(e) });
    } finally { setSaving(false); }
  }

  const remove = (a: Address) => alert({
    header: 'Remover endereço?',
    message: `${a.logradouro}, ${a.numero} será removido da sua conta.`,
    buttons: [{ text: 'Cancelar', role: 'cancel' }, {
      text: 'Remover', role: 'destructive', handler: () => {
        usersApi.deleteAddress(a.id).then(reloadMe).then(() => toast({ message: 'Endereço removido.', duration: 2500 }))
          .catch((e) => toast({ message: messageOf(e), duration: 3000 }));
      },
    }],
  });

  async function fillCep(cep: string) {
    try {
      const r = await lookupCep(cep);
      if (r) setEditing((x) => x && { ...x, data: { ...x.data, ...r } });
    } catch { /* ViaCEP falhou: preenchimento manual */ }
  }

  const set = (k: keyof AddressInput, v: string | boolean) => setEditing((x) => x && { ...x, data: { ...x.data, [k]: v } });

  return (
    <IonPage>
      <SubHeader title="Endereços" back="/tabs/perfil" />
      <IonContent>
        <div className="page-pad stack">
          <PageTitle title="Meus endereços" subtitle="Gerencie os endereços associados à sua conta." />
          {list.length === 0 && <EmptyState icon={locationOutline} title="Nenhum endereço cadastrado" />}
          {list.map((a) => (
            <div key={a.id} className="addr-card">
              {a.is_primary && <span className="chip chip-published">Principal</span>}
              <p className="addr-line">{a.logradouro}, {a.numero}{a.complemento ? ` - ${a.complemento}` : ''}</p>
              <p className="addr-sub">{a.bairro}, {a.cidade} - {a.estado} | CEP: {maskCep(a.cep)}</p>
              <div className="text-actions">
                <button type="button" disabled={!online}
                  onClick={() => { setErr({}); setEditing({ id: a.id, data: { ...blank, ...a, cep: maskCep(a.cep) } }); }}>
                  <IonIcon icon={createOutline} aria-hidden="true" />Editar
                </button>
                <button type="button" className="danger" disabled={!online} onClick={() => remove(a)}>
                  <IonIcon icon={trashOutline} aria-hidden="true" />Remover
                </button>
              </div>
            </div>
          ))}
          <button type="button" className="dashed-add" disabled={!online} onClick={() => { setErr({}); setEditing({ id: null, data: { ...blank } }); }}>
            <IonIcon icon={add} aria-hidden="true" />Adicionar novo endereço
          </button>
        </div>

        <IonModal isOpen={!!editing} onDidDismiss={() => setEditing(null)}>
          <IonHeader><IonToolbar>
            <IonTitle>{editing?.id ? 'Editar endereço' : 'Novo endereço'}</IonTitle>
            <IonButtons slot="end"><IonButton onClick={() => setEditing(null)}>Fechar</IonButton></IonButtons>
          </IonToolbar></IonHeader>
          {editing && (
            <IonContent className="ion-padding">
              <IonList lines="full">
                <IonItem><IonInput label="CEP" labelPlacement="stacked" inputmode="numeric" value={editing.data.cep}
                  onIonInput={(e) => { const v = maskCep(e.detail.value ?? ''); set('cep', v); if (isCep(v)) void fillCep(v); }} /></IonItem>
                <FieldError msg={err.cep} />
                <IonItem><IonInput label="Rua" labelPlacement="stacked" value={editing.data.logradouro} onIonInput={(e) => set('logradouro', e.detail.value ?? '')} /></IonItem>
                <FieldError msg={err.logradouro} />
                <IonItem><IonInput label="Número" labelPlacement="stacked" value={editing.data.numero} onIonInput={(e) => set('numero', e.detail.value ?? '')} /></IonItem>
                <FieldError msg={err.numero} />
                <IonItem><IonInput label="Complemento (opcional)" labelPlacement="stacked" value={editing.data.complemento} onIonInput={(e) => set('complemento', e.detail.value ?? '')} /></IonItem>
                <IonItem><IonInput label="Bairro" labelPlacement="stacked" value={editing.data.bairro} onIonInput={(e) => set('bairro', e.detail.value ?? '')} /></IonItem>
                <FieldError msg={err.bairro} />
                <IonItem><IonInput label="Cidade" labelPlacement="stacked" value={editing.data.cidade} onIonInput={(e) => set('cidade', e.detail.value ?? '')} /></IonItem>
                <FieldError msg={err.cidade} />
                <IonItem>
                  <IonSelect label="Estado" labelPlacement="stacked" value={editing.data.estado} onIonChange={(e) => set('estado', e.detail.value)} interface="action-sheet" cancelText="Cancelar">
                    {UFS.map((u) => <IonSelectOption key={u} value={u}>{u}</IonSelectOption>)}
                  </IonSelect>
                </IonItem>
                <FieldError msg={err.estado} />
                <IonItem><IonCheckbox checked={editing.data.is_primary} onIonChange={(e) => set('is_primary', e.detail.checked)}>Endereço principal</IonCheckbox></IonItem>
              </IonList>
              {err.form && <div className="error-box" role="alert">{err.form}</div>}
              <IonButton expand="block" onClick={save} disabled={saving || !online}>{saving ? 'Salvando…' : 'Salvar endereço'}</IonButton>
            </IonContent>
          )}
        </IonModal>
      </IonContent>
    </IonPage>
  );
}
