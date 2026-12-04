import { IonButton, IonIcon } from '@ionic/react';
import { add, remove } from 'ionicons/icons';

export function Counter({ label, value, onChange, max = 20 }: { label: string; value: number; onChange: (v: number) => void; max?: number }) {
  return (
    <div className="counter">
      <span>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <IonButton fill="outline" aria-label={`Diminuir ${label}`} disabled={value <= 0} onClick={() => onChange(value - 1)}>
          <IonIcon icon={remove} slot="icon-only" />
        </IonButton>
        <span className="value" aria-live="polite" aria-label={`${label}: ${value}`}>{value}</span>
        <IonButton fill="outline" aria-label={`Aumentar ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          <IonIcon icon={add} slot="icon-only" />
        </IonButton>
      </div>
    </div>
  );
}
