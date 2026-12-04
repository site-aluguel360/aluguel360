import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { useEffect } from 'react';
import { Navigate, Route, useLocation } from 'react-router-dom';
import { SessionProvider, useSession } from './auth/SessionContext';
import Login from './pages/auth/Login';
import Recover from './pages/auth/Recover';
import SessionExpired from './pages/auth/SessionExpired';
import Splash from './pages/auth/Splash';
import Wizard from './pages/cadastro/Wizard';
import ListingDetail from './pages/ListingDetail';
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

/**
 * Cada estado de sessão tem seu próprio conjunto de rotas: depois de sair, as telas
 * autenticadas deixam de existir (o "voltar" não retorna a elas).
 */
function Routes() {
  const { status, clearLocal } = useSession();

  if (status === 'starting' || status === 'unreachable') return <Splash />;
  if (status === 'expired') return <SessionExpired onContinue={() => { void clearLocal(); }} />;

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
      <Route path="/anuncio/:id" element={<ListingDetail />} />
      <Route path="/cadastro" element={<Wizard key="novo" />} />
      <Route path="/cadastro/:id" element={<Wizard />} />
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
  const { status, bootstrap } = useSession();
  useEffect(() => { void bootstrap(); }, [bootstrap]); // uma vez: este componente não é recriado
  const group = status === 'authenticated' ? 'in' : status === 'anonymous' ? 'out' : 'boot';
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
