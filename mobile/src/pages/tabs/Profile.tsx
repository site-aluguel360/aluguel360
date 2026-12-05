import { IonContent, IonIcon, IonPage, useIonAlert, useIonRouter } from '@ionic/react';
import { chevronForward, createOutline, homeOutline, lockClosedOutline, logOutOutline, personOutline, trashOutline, locationOutline, notificationsOutline } from 'ionicons/icons';
import { useSession } from '../../auth/SessionContext';
import { SubHeader } from '../../components/SubHeader';
import { formatDate, initials, maskPhone } from '../../domain/formatters';

/** Perfil no estilo da área "Minha conta" do site. Só itens com suporte real na API. */
export default function Profile() {
  const { user, logout } = useSession();
  const router = useIonRouter();
  const [alert] = useIonAlert();

  const confirmLogout = () => alert({
    header: 'Sair da conta?',
    message: 'Você precisará entrar de novo com e-mail e senha.',
    buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: 'Sair', role: 'confirm', handler: () => { void logout(); } }],
  });

  const incomplete = !user?.telefone || !user?.data_nascimento;
  const items = [
    { icon: notificationsOutline, label: 'Atividades', to: '/tabs/atividades' },
    { icon: personOutline, label: 'Dados pessoais', to: '/perfil/editar' },
    { icon: locationOutline, label: 'Endereços', to: '/perfil/enderecos' },
    { icon: homeOutline, label: 'Meus imóveis', to: '/tabs/imoveis' },
    { icon: lockClosedOutline, label: 'Segurança', to: '/perfil/sessoes' },
  ];

  return (
    <IonPage>
      <SubHeader title="Perfil" back="/tabs/inicio" />
      <IonContent>
        <div className="page-pad">
          <section className="profile-head">
            <div className="avatar" aria-hidden="true">{initials(user?.nome)}</div>
            <div className="profile-id">
              <h1>{user?.nome || 'Sem nome'}</h1>
              <p>{user?.email}</p>
              {incomplete && (
                <p className="profile-hint">
                  Cadastro incompleto, vamos{' '}
                  <button type="button" className="inline-link" onClick={() => router.push('/perfil/editar')}>completar seu cadastro</button>
                </p>
              )}
            </div>
          </section>
          <button type="button" className="btn-outline" onClick={() => router.push('/perfil/editar')}>
            <IonIcon icon={createOutline} aria-hidden="true" />Editar perfil
          </button>

          <div className="info-grid">
            <div><span>Telefone</span><strong>{user?.telefone ? maskPhone(user.telefone) : 'Não informado'}</strong></div>
            <div><span>Nascimento</span><strong>{user?.data_nascimento ? formatDate(`${user.data_nascimento}T12:00:00`) : 'Não informado'}</strong></div>
          </div>

          <p className="menu-title">Minha conta</p>
          <nav className="menu" aria-label="Minha conta">
            {items.map((i) => (
              <button key={i.to} type="button" onClick={() => router.push(i.to)}>
                <IonIcon icon={i.icon} aria-hidden="true" /><span>{i.label}</span><IonIcon className="menu-chevron" icon={chevronForward} aria-hidden="true" />
              </button>
            ))}
          </nav>
          <p className="muted" style={{ margin: '8px 4px 0' }}>Para trocar a senha, saia e use “Esqueci minha senha” na tela de entrada.</p>

          <nav className="menu" aria-label="Sessão" style={{ marginTop: 16 }}>
            <button type="button" onClick={confirmLogout}>
              <IonIcon icon={logOutOutline} aria-hidden="true" /><span>Sair</span>
            </button>
            <button type="button" className="danger" onClick={() => router.push('/perfil/excluir')}>
              <IonIcon icon={trashOutline} aria-hidden="true" /><span>Excluir minha conta</span>
            </button>
          </nav>
        </div>
      </IonContent>
    </IonPage>
  );
}
