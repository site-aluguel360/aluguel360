import { IonBadge, IonLabel, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/react';
import { BarChart3, Building2, MessageSquare, PlusCircle, Star } from 'lucide-react';
import { useEffect } from 'react';
import { Navigate, Route } from 'react-router-dom';
import Anunciar from '../../features/anunciar/Anunciar';
import { useLeads } from '../../state/leadsStore';
import { listingsStore, useListings } from '../../state/listingsStore';
import ListingDetail from '../ListingDetail';
import Activities from './Activities';
import Home from './Home';
import Leads from './Leads';
import Listings from './Listings';
import Profile from './Profile';
import Reputation from './Reputation';

/** Barra do mockup: Reputação · Imóveis · Início (botão central elevado) · Interessados · Anunciar. */
export default function Tabs() {
  const { items } = useListings();
  const naoLidos = useLeads(items).filter((l) => l.naoLido).length;
  useEffect(() => { void listingsStore.ensureLoaded(); }, []);

  return (
    <IonTabs>
      <IonRouterOutlet>
        <Route path="/tabs/inicio" element={<Home />} />
        <Route path="/tabs/imoveis" element={<Listings />} />
        <Route path="/tabs/imoveis/:id" element={<ListingDetail />} />
        <Route path="/tabs/anunciar" element={<Anunciar />} />
        <Route path="/tabs/interessados" element={<Leads />} />
        <Route path="/tabs/reputacao" element={<Reputation />} />
        <Route path="/tabs/atividades" element={<Activities />} />
        <Route path="/tabs/perfil" element={<Profile />} />
        <Route path="/tabs" element={<Navigate to="/tabs/inicio" replace />} />
      </IonRouterOutlet>

      <IonTabBar slot="bottom" className="tabbar">
        <IonTabButton tab="reputacao" href="/tabs/reputacao">
          <Star aria-hidden="true" />
          <IonLabel>Reputação</IonLabel>
        </IonTabButton>

        <IonTabButton tab="imoveis" href="/tabs/imoveis">
          <Building2 aria-hidden="true" />
          <IonLabel>{items.length === 1 ? 'Meu Imóvel' : 'Imóveis'}</IonLabel>
        </IonTabButton>

        <IonTabButton tab="inicio" href="/tabs/inicio">
          <span className="tab-centro" aria-hidden="true"><BarChart3 /></span>
          <IonLabel>Início</IonLabel>
        </IonTabButton>

        <IonTabButton tab="interessados" href="/tabs/interessados">
          <MessageSquare aria-hidden="true" />
          {naoLidos > 0 && <IonBadge>{naoLidos > 99 ? '99+' : naoLidos}</IonBadge>}
          <IonLabel>Interessados</IonLabel>
        </IonTabButton>

        <IonTabButton tab="anunciar" href="/tabs/anunciar" className="tab-anunciar">
          <PlusCircle aria-hidden="true" />
          <IonLabel>Anunciar</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  );
}
