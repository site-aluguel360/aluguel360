import { IonButton, IonContent, IonIcon, IonInput, IonInputPasswordToggle, IonItem, IonList, IonPage, IonText, useIonRouter } from '@ionic/react';
import { useState, type FormEvent } from 'react';
import { messageOf } from '../../api/errors';
import { useSession } from '../../auth/SessionContext';
import { FieldError, OfflineBanner } from '../../components/States';
import { isEmail } from '../../domain/validators';
import { OFFLINE_ACTION_HINT, useOnline } from '../../hooks/useOnline';
import { informationCircleOutline } from 'ionicons/icons';

export default function Login({ notice }: { notice?: string }) {
  const { login } = useSession();
  const router = useIonRouter();
  const online = useOnline();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [errors, setErrors] = useState<{ email?: string; senha?: string; form?: string }>({});
  const [sending, setSending] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (sending) return; // prevenção de duplo envio
    const errs: typeof errors = {};
    if (!isEmail(email)) errs.email = 'Informe um e-mail válido, por exemplo nome@email.com.';
    if (!senha) errs.senha = 'Informe sua senha.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSending(true);
    try {
      await login(email, senha);
      setSenha('');
    } catch (err) {
      setErrors({ form: messageOf(err) });
    } finally {
      setSending(false);
    }
  }

  return (
    <IonPage>
      <OfflineBanner show={!online} />
      <IonContent className="auth-page">
        <div className="auth-hero">
          <img className="logo-dark" src="/logo-dark-bg.png" alt="Aluguel360" />
          <p>Área do proprietário</p>
        </div>
        <form onSubmit={submit} noValidate className="stack auth-card">
          <div>
            <h1 className="auth-title">Entrar</h1>
            <p className="muted" style={{ margin: 0 }}>Acompanhe e gerencie seus imóveis.</p>
          </div>
          {notice && (
            <p className="card" role="status"><IonIcon icon={informationCircleOutline} aria-hidden="true" /> {notice}</p>
          )}
          <IonList lines="full">
            <IonItem>
              <IonInput label="E-mail" labelPlacement="stacked" type="email" inputmode="email" autocomplete="email"
                value={email} onIonInput={(e) => setEmail(e.detail.value ?? '')} />
            </IonItem>
            <FieldError msg={errors.email} />
            <IonItem>
              <IonInput label="Senha" labelPlacement="stacked" type="password" autocomplete="current-password"
                value={senha} onIonInput={(e) => setSenha(e.detail.value ?? '')}>
                <IonInputPasswordToggle slot="end" />
              </IonInput>
            </IonItem>
            <FieldError msg={errors.senha} />
          </IonList>
          {errors.form && <div className="error-box" role="alert">{errors.form}</div>}
          <IonButton type="submit" expand="block" disabled={sending || !online}>
            {sending ? 'Entrando…' : 'Entrar'}
          </IonButton>
          {!online && <IonText className="muted">{OFFLINE_ACTION_HINT}</IonText>}
          <IonButton fill="clear" expand="block" onClick={() => router.push('/recuperar')}>Esqueci minha senha</IonButton>
          <p className="muted" style={{ textAlign: 'center' }}>
            Ainda não tem conta? Crie pelo site do Aluguel360 e depois entre aqui.
          </p>
        </form>
      </IonContent>
    </IonPage>
  );
}
