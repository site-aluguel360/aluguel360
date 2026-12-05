import { IonIcon } from '@ionic/react';
import { informationCircleOutline } from 'ionicons/icons';

/**
 * Marca as telas que ainda rodam sobre src/mocks/engagement.ts. Discreta de propósito:
 * a tela funciona por inteiro; o aviso só evita que números simulados sejam lidos como reais.
 */
export function DemoDataNote({ text = 'Dados de demonstração. Esta área passa a usar informações reais quando a API disponibilizar estes recursos.' }: { text?: string }) {
  return (
    <p className="demo-note" role="note">
      <IonIcon icon={informationCircleOutline} aria-hidden="true" />
      {text}
    </p>
  );
}
