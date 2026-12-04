import { IonButton, IonContent, IonInput, IonItem, IonList, IonPage, useIonRouter, useIonToast } from '@ionic/react';
import { useState, type FormEvent } from 'react';
import { ApiError, messageOf } from '../../api/errors';
import { usersApi } from '../../api/services';
import { useSession } from '../../auth/SessionContext';
import { FieldError } from '../../components/States';
import { SubHeader } from '../../components/SubHeader';
import { maskPhone, onlyDigits } from '../../domain/formatters';
import { isPhone } from '../../domain/validators';
import { OFFLINE_ACTION_HINT, useOnline } from '../../hooks/useOnline';

/** A API permite editar somente nome, telefone e data de nascimento. E-mail é somente leitura. */
export default function EditProfile() {
  const { user, setUser } = useSession();
  const router = useIonRouter();
  const online = useOnline();
  const [toast] = useIonToast();
  const [nome, setNome] = useState(user?.nome ?? '');
  const [telefone, setTelefone] = useState(maskPhone(user?.telefone ?? ''));
  const [nasc, setNasc] = useState(user?.data_nascimento ?? '');
  const [err, setErr] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    const errs: Record<string, string> = {};
    if (!nome.trim()) errs.nome = 'Informe seu nome.';
    if (telefone && !isPhone(telefone)) errs.telefone = 'Informe o telefone com DDD, por exemplo (11) 98765-4321.';
    setErr(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const body: Record<string, string | null> = {};
      if (nome.trim() !== user?.nome) body.nome = nome.trim();
      if (onlyDigits(telefone) !== onlyDigits(user?.telefone ?? '')) body.telefone = onlyDigits(telefone);
      if ((nasc || null) !== (user?.data_nascimento ?? null)) body.data_nascimento = nasc || null;
      if (Object.keys(body).length) setUser(await usersApi.updateMe(body));
      void toast({ message: 'Seus dados foram atualizados.', duration: 2500 });
      router.goBack();
    } catch (ex) {
      setErr({ ...(ex instanceof ApiError ? ex.fieldErrors : {}), form: messageOf(ex) });
    } finally { setSaving(false); }
  }

  return (
    <IonPage>
      <SubHeader title="Editar dados pessoais" back="/tabs/perfil" />
      <IonContent className="ion-padding">
        <form onSubmit={save} noValidate className="stack">
          <IonList lines="full">
            <IonItem><IonInput label="Nome completo" labelPlacement="stacked" value={nome} autocomplete="name" onIonInput={(e) => setNome(e.detail.value ?? '')} /></IonItem>
            <FieldError msg={err.nome} />
            <IonItem><IonInput label="E-mail (não pode ser alterado)" labelPlacement="stacked" value={user?.email} readonly /></IonItem>
            <IonItem><IonInput label="Telefone com DDD" labelPlacement="stacked" inputmode="tel" value={telefone} onIonInput={(e) => setTelefone(maskPhone(e.detail.value ?? ''))} /></IonItem>
            <FieldError msg={err.telefone} />
            <IonItem><IonInput label="Data de nascimento" labelPlacement="stacked" type="date" value={nasc} onIonInput={(e) => setNasc(e.detail.value ?? '')} /></IonItem>
            <FieldError msg={err.data_nascimento} />
          </IonList>
          {err.form && <div className="error-box" role="alert">{err.form}</div>}
          <IonButton type="submit" expand="block" disabled={saving || !online}>{saving ? 'Salvando…' : 'Salvar alterações'}</IonButton>
          {!online && <p className="muted">{OFFLINE_ACTION_HINT}</p>}
        </form>
      </IonContent>
    </IonPage>
  );
}
