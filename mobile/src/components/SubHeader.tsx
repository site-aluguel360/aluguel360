import { IonBackButton, IonButtons, IonHeader, IonTitle, IonToolbar } from '@ionic/react';

export function SubHeader({ title, back = '/tabs/inicio' }: { title: string; back?: string }) {
  return (
    <IonHeader className="ion-no-border sub-header">
      <IonToolbar>
        <IonButtons slot="start"><IonBackButton defaultHref={back} text="Voltar" /></IonButtons>
        <IonTitle>{title}</IonTitle>
      </IonToolbar>
    </IonHeader>
  );
}
