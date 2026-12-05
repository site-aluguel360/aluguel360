import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { useEffect, useState } from 'react';
import { Navigate, Route, useLocation } from 'react-router-dom';
import { SessionProvider, useSession } from './auth/SessionContext';
import Login from './pages/auth/Login';
import Recover from './pages/auth/Recover';
import SessionExpired from './pages/auth/SessionExpired';
import Splash from './pages/auth/Splash';
import Preview from './pages/Preview';
import Addresses from './pages/perfil/Addresses';
import DeleteAccount from './pages/perfil/DeleteAccount';
import EditProfile from './pages/perfil/EditProfile';
import Sessions from './pages/perfil/Sessions';
import Tabs from './pages/tabs/Tabs';

setupIonicReact({ mode: 'md' });

function LoginRoute() {
  const params = new URLSearchParams(useLocation().search);
  return <Login notice={params.get('senha') === 'alterada' ? 'Senha alterada. Entre com a nova senha.' : undefined} />;
}

const BOOT_AT = Date.now();
/** Duração do vídeo da splash: ele toca inteiro mesmo quando a API responde antes. */
const SPLASH_MIN_MS = 5000;

function useSplashHold(): [boolean, () => void] {
  const [held, setHeld] = useState(() => Date.now() - BOOT_AT < SPLASH_MIN_MS);
  useEffect(() => {
    if (!held) return;
    const left = SPLASH_MIN_MS - (Date.now() - BOOT_AT);
    const t = setTimeout(() => setHeld(false), Math.max(0, left));
    return () => clearTimeout(t);
  }, [held]);
  return [held, () => setHeld(false)];
}

/**
 * Cada estado de sessão tem seu próprio conjunto de rotas: depois de sair, as telas
 * autenticadas deixam de existir (o "voltar" não retorna a elas).
 */
function Routes() {
  const { status } = useSession();

  if (status === 'anonymous') {
    return (
      <IonRouterOutlet>
        <Route path="/login" element={<LoginRoute />} />
        <Route path="/recuperar" element={<Recover />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </IonRouterOutlet>
    );
  }

  return (
    <IonRouterOutlet>
      <Route path="/tabs/*" element={<Tabs />} />
      <Route path="/previa/:id" element={<Preview />} />
      <Route path="/perfil/editar" element={<EditProfile />} />
      <Route path="/perfil/enderecos" element={<Addresses />} />
      <Route path="/perfil/sessoes" element={<Sessions />} />
      <Route path="/perfil/excluir" element={<DeleteAccount />} />
      <Route path="*" element={<Navigate to="/tabs/inicio" replace />} />
    </IonRouterOutlet>
  );
}

const PUBLIC_PATHS = ['/login', '/recuperar'];

/**
 * O roteador do Ionic não troca bem de conjunto de rotas com o app aberto (ao entrar a URL
 * ficava em /login; ao sair a tela piscava). Por isso, a cada mudança de grupo da sessão o
 * roteador é recriado — o mesmo que um recarregamento faz — já com a URL de destino certa.
 * Isso também descarta a pilha de telas: depois de sair, "voltar" não reabre telas logadas.
 */
function SessionRouter() {
  const { status, bootstrap, clearLocal } = useSession();
  useEffect(() => { void bootstrap(); }, [bootstrap]); // uma vez: este componente não é recriado
  const [holding, pular] = useSplashHold();

  // Estas telas ficam FORA do roteador de propósito: ele é recriado a cada troca de grupo
  // (key) e, se a splash estivesse dentro, o vídeo reiniciaria quando a sessão resolvesse.
  // Falha de rede aparece na hora; nos demais casos a splash fica até o vídeo acabar.
  if (status === 'unreachable') return <Splash />;
  if (status === 'starting' || holding) return <Splash ready={status !== 'starting'} onSkip={pular} />;
  if (status === 'expired') return <SessionExpired onContinue={() => { void clearLocal(); }} />;

  const group = status === 'authenticated' ? 'in' : 'out';
  const { pathname } = window.location;
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));
  if (group === 'in' && isPublic) window.history.replaceState(null, '', '/tabs/inicio');
  if (group === 'out' && !isPublic) window.history.replaceState(null, '', '/login');
  return (
    <IonReactRouter key={group}>
      <Routes />
    </IonReactRouter>
  );
}

export default function App() {
  return (
    <IonApp>
      <SessionProvider>
        <SessionRouter />
      </SessionProvider>
    </IonApp>
  );
}
