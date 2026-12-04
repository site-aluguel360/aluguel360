import { IonIcon, IonLabel, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/react';
import { businessOutline, clipboardOutline, homeOutline, personOutline } from 'ionicons/icons';
import { Navigate, Route } from 'react-router-dom';
import Activities from './Activities';
import Home from './Home';
import Listings from './Listings';
import Profile from './Profile';

/** 4 destinos fixos. Cadastro, edição e detalhe abrem em tela cheia, sem a barra (foco no fluxo). */
export default function Tabs() {
  return (
    <IonTabs>
      <IonRouterOutlet>
        <Route path="/tabs/inicio" element={<Home />} />
        <Route path="/tabs/imoveis" element={<Listings />} />
        <Route path="/tabs/atividades" element={<Activities />} />
        <Route path="/tabs/perfil" element={<Profile />} />
        <Route path="/tabs" element={<Navigate to="/tabs/inicio" replace />} />
      </IonRouterOutlet>
      <IonTabBar slot="bottom">
        <IonTabButton tab="inicio" href="/tabs/inicio"><IonIcon icon={homeOutline} aria-hidden="true" /><IonLabel>Início</IonLabel></IonTabButton>
        <IonTabButton tab="imoveis" href="/tabs/imoveis"><IonIcon icon={businessOutline} aria-hidden="true" /><IonLabel>Imóveis</IonLabel></IonTabButton>
        <IonTabButton tab="atividades" href="/tabs/atividades"><IonIcon icon={clipboardOutline} aria-hidden="true" /><IonLabel>Atividades</IonLabel></IonTabButton>
        <IonTabButton tab="perfil" href="/tabs/perfil"><IonIcon icon={personOutline} aria-hidden="true" /><IonLabel>Perfil</IonLabel></IonTabButton>
      </IonTabBar>
    </IonTabs>
  );
}
