import { IonButton, IonContent, IonPage } from '@ionic/react';
import { useEffect, useState } from 'react';
import { useSession } from '../../auth/SessionContext';

const STAGES = [
  'Iniciando conexão segura...',
  'Acordando os servidores...',
  'Preparando seus imóveis...',
];

/**
 * Ocupa a espera pela API — que hiberna quando ociosa — com o vídeo da marca.
 * Sem spinner infinito: falha de rede mostra erro com "Tentar novamente".
 */
/** `ready`: a sessão já foi resolvida e só falta o vídeo terminar. */
export default function Splash({ ready = false, onSkip }: { ready?: boolean; onSkip?: () => void }) {
  const { status, startupError, bootstrap } = useSession();
  const [elapsed, setElapsed] = useState(0);
  const failed = status === 'unreachable';

  useEffect(() => {
    if (failed) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [failed]);

  // Curva que desacelera: avança rápido no início e nunca finge conclusão antes da resposta.
  const pct = ready ? 100 : Math.min(95, Math.round((1 - Math.exp(-elapsed / 16)) * 100));
  const stage = ready
    ? STAGES[STAGES.length - 1]
    : STAGES[Math.min(STAGES.length - 1, Math.floor(elapsed / 10))];

  return (
    <IonPage>
      <IonContent fullscreen className="splash-page">
        <div className="splash-wrap">
          <video
            className="splash-video"
            src="/tela-splash.mp4"
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
          />
          {ready && onSkip && <button type="button" className="splash-skip" onClick={onSkip}>Pular intro</button>}
          {failed ? (
            <div className="splash-foot" role="alert">
              <p className="splash-stage">Não foi possível conectar</p>
              <p className="splash-note">{startupError}</p>
              <IonButton color="secondary" onClick={bootstrap}>Tentar novamente</IonButton>
            </div>
          ) : (
            <div className="splash-foot">
              <p className="splash-tag">Gestão inteligente para proprietários</p>
              <p className="splash-stage" aria-live="polite"><span>{stage}</span><b>{pct}%</b></p>
              <div className="splash-bar">
                <div className="splash-bar-fill" style={{ width: `${pct}%` }} />
              </div>
              <p className="splash-note">
                O servidor Render pode levar alguns instantes para acordar na primeira conexão.
              </p>
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
}
