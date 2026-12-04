import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonInputPasswordToggle, IonItem, IonList, IonPage, IonTitle, IonToolbar, useIonRouter } from '@ionic/react';
import { useState, type FormEvent } from 'react';
import { ApiError, messageOf } from '../../api/errors';
import { authApi } from '../../api/services';
import { FieldError } from '../../components/States';
import { isEmail, isOtp } from '../../domain/validators';
import { useOnline } from '../../hooks/useOnline';

/**
 * Recuperação por código (OTP) em 3 passos: e-mail → código → nova senha.
 * Regras da API: código de 6 dígitos, expira (10 min), 3 tentativas; verificar e redefinir
 * consomem tentativa cada (F-18). Pedido de código: 3 por hora.
 */
export default function Recover() {
  const router = useIonRouter();
  const online = useOnline();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [senha, setSenha] = useState('');
  const [confirma, setConfirma] = useState('');
  const [err, setErr] = useState<Record<string, string>>({});
  const [info, setInfo] = useState('');
  const [sending, setSending] = useState(false);

  async function run(fn: () => Promise<void>) {
    if (sending) return;
    setSending(true);
    try { await fn(); } catch (e) {
      const fe = e instanceof ApiError ? e.fieldErrors : {};
      setErr({ ...fe, form: messageOf(e) });
    } finally { setSending(false); }
  }

  const sendCode = (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setErr({ email: 'Informe um e-mail válido.' });
    setErr({});
    void run(async () => {
      const r = await authApi.forgotPassword(email.trim());
      setInfo(r.message); // mensagem neutra: a API não revela se o e-mail existe
      setStep(2);
    });
  };

  const checkCode = (e: FormEvent) => {
    e.preventDefault();
    if (!isOtp(codigo)) return setErr({ codigo: 'O código tem 6 números.' });
    setErr({});
    void run(async () => { await authApi.verifyOtp(email.trim(), codigo.trim()); setStep(3); });
  };

  const reset = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (senha.length < 8) errs.nova_senha = 'A senha precisa ter pelo menos 8 caracteres.';
    if (senha !== confirma) errs.confirmar_nova_senha = 'As senhas não são iguais.';
    setErr(errs);
    if (Object.keys(errs).length) return;
    void run(async () => {
      await authApi.resetPassword(email.trim(), codigo.trim(), senha, confirma);
      router.push('/login?senha=alterada', 'root', 'replace');
    });
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonBackButton defaultHref="/login" text="Voltar" /></IonButtons>
          <IonTitle>Recuperar acesso</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <p className="muted">Etapa {step} de 3</p>
        {step === 1 && (
          <form onSubmit={sendCode} noValidate className="stack">
            <p>Informe o e-mail da sua conta. Se ele estiver cadastrado, enviaremos um código de 6 números.</p>
            <IonList lines="full"><IonItem>
              <IonInput label="E-mail" labelPlacement="stacked" type="email" inputmode="email" value={email}
                onIonInput={(e) => setEmail(e.detail.value ?? '')} />
            </IonItem></IonList>
            <FieldError msg={err.email} />
            {err.form && <div className="error-box" role="alert">{err.form}</div>}
            <IonButton type="submit" expand="block" disabled={sending || !online}>{sending ? 'Enviando…' : 'Enviar código'}</IonButton>
            <p className="muted">Você pode pedir no máximo 3 códigos por hora.</p>
          </form>
        )}
        {step === 2 && (
          <form onSubmit={checkCode} noValidate className="stack">
            <p>{info}</p>
            <p className="muted">O código vale por 10 minutos e aceita até 3 tentativas no total (a verificação e a troca de senha contam). Confira com calma antes de enviar.</p>
            <IonList lines="full"><IonItem>
              <IonInput label="Código de 6 números" labelPlacement="stacked" inputmode="numeric" maxlength={6}
                autocomplete="one-time-code" value={codigo} onIonInput={(e) => setCodigo((e.detail.value ?? '').replace(/\D/g, ''))} />
            </IonItem></IonList>
            <FieldError msg={err.codigo} />
            {err.form && <div className="error-box" role="alert">{err.form} Se as tentativas acabaram, peça um novo código.</div>}
            <IonButton type="submit" expand="block" disabled={sending || !online}>{sending ? 'Verificando…' : 'Verificar código'}</IonButton>
            <IonButton fill="clear" expand="block" onClick={() => { setStep(1); setCodigo(''); setErr({}); }}>Pedir um novo código</IonButton>
          </form>
        )}
        {step === 3 && (
          <form onSubmit={reset} noValidate className="stack">
            <p>Crie sua nova senha.</p>
            <IonList lines="full">
              <IonItem>
                <IonInput label="Nova senha (mínimo 8 caracteres)" labelPlacement="stacked" type="password" autocomplete="new-password"
                  value={senha} onIonInput={(e) => setSenha(e.detail.value ?? '')}>
                  <IonInputPasswordToggle slot="end" />
                </IonInput>
              </IonItem>
              <FieldError msg={err.nova_senha} />
              <IonItem>
                <IonInput label="Repita a nova senha" labelPlacement="stacked" type="password" autocomplete="new-password"
                  value={confirma} onIonInput={(e) => setConfirma(e.detail.value ?? '')}>
                  <IonInputPasswordToggle slot="end" />
                </IonInput>
              </IonItem>
              <FieldError msg={err.confirmar_nova_senha} />
            </IonList>
            {err.form && <div className="error-box" role="alert">{err.form}</div>}
            <IonButton type="submit" expand="block" disabled={sending || !online}>{sending ? 'Salvando…' : 'Salvar nova senha'}</IonButton>
          </form>
        )}
      </IonContent>
    </IonPage>
  );
}
