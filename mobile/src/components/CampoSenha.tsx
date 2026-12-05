import { IonButton, IonIcon, IonInput } from '@ionic/react';
import { eyeOffOutline, eyeOutline } from 'ionicons/icons';
import { useState } from 'react';

/**
 * Campo de senha com "mostrar/ocultar". Não usa IonInputPasswordToggle: ele troca o `type`
 * direto no elemento, e o React volta a aplicar type="password" na tecla seguinte. Aqui o
 * `type` vem do estado, então a escolha se mantém enquanto a pessoa digita.
 */
export function CampoSenha({ label, value, onChange, autocomplete }: {
  label: string; value: string; onChange: (v: string) => void; autocomplete: 'current-password' | 'new-password';
}) {
  const [visivel, setVisivel] = useState(false);
  return (
    <IonInput label={label} labelPlacement="stacked" type={visivel ? 'text' : 'password'} autocomplete={autocomplete}
      // Sem isto o Ionic apaga a senha inteira ao voltar a digitar nela.
      clearOnEdit={false} autocapitalize="off" spellcheck={false}
      value={value} onIonInput={(e) => onChange(e.detail.value ?? '')}>
      <IonButton slot="end" fill="clear" color="medium" aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={visivel} data-olho
        // Mantém o cursor e o teclado no campo ao tocar no olho.
        onMouseDown={(e) => e.preventDefault()} onClick={() => setVisivel((v) => !v)}>
        <IonIcon slot="icon-only" icon={visivel ? eyeOffOutline : eyeOutline} aria-hidden="true" />
      </IonButton>
    </IonInput>
  );
}
