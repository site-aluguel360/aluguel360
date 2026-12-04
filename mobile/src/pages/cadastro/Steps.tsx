import { IonButton, IonCheckbox, IonInput, IonItem, IonList, IonRadio, IonRadioGroup, IonSelect, IonSelectOption, IonTextarea, IonToggle } from '@ionic/react';
import { useState } from 'react';
import { lookupCep } from '../../api/services';
import type { FeatureKey } from '../../api/types';
import { Counter } from '../../components/Counter';
import { FieldError } from '../../components/States';
import type { Missing } from '../../domain/completeness';
import { formatBRL, maskCep, parseBRL } from '../../domain/formatters';
import { FEATURES, GARANTIAS, PROPERTY_TYPES, ROOM_TYPES, UFS, labelOf } from '../../domain/labels';
import { isCep } from '../../domain/validators';
import type { WizardForm } from '../../state/wizardForm';

export interface StepProps {
  form: WizardForm;
  set: <K extends keyof WizardForm>(k: K, v: WizardForm[K]) => void;
  errors: Record<string, string>;
  readOnly?: boolean;
}

export const STEP_TITLES = [
  'Antes de começar', 'Dados básicos', 'Características e cômodos', 'Localização',
  'Fotos e vídeo', 'Valores e condições', 'Título e descrição', 'Revisão',
];

export function Intro() {
  return (
    <div className="stack">
      <p className="title-lg">O que você vai precisar</p>
      <ul>
        <li>Tipo e área do imóvel (m²).</li>
        <li>Quantidade de quartos, banheiros e outros cômodos.</li>
        <li>Endereço completo com CEP.</li>
        <li><strong>Fotos:</strong> uma de capa, a fachada e <strong>uma foto de cada cômodo</strong> que você informar (ex.: 2 quartos = 2 fotos). O vídeo é opcional.</li>
        <li>Valor do aluguel, condomínio, IPTU e tipo de garantia.</li>
      </ul>
      <p className="muted">O cadastro é salvo como rascunho a cada etapa. Você pode sair e continuar depois em “Meus imóveis”.</p>
    </div>
  );
}

export function StepBasic({ form, set, errors, readOnly }: StepProps) {
  return (
    <div className="stack">
      <p className="section-title">Tipo de imóvel</p>
      <IonList lines="none">
        <IonRadioGroup value={form.tipo} onIonChange={(e) => set('tipo', e.detail.value)}>
          {PROPERTY_TYPES.map((t) => (
            <IonItem key={t.value}><IonRadio value={t.value} disabled={readOnly} labelPlacement="end" justify="start">{t.label}</IonRadio></IonItem>
          ))}
        </IonRadioGroup>
      </IonList>
      <IonList lines="full">
        <IonItem>
          <IonInput label="Área total (m²)" labelPlacement="stacked" inputmode="decimal" readonly={readOnly}
            value={form.area_m2 ? String(form.area_m2).replace('.', ',') : ''}
            onIonInput={(e) => set('area_m2', Number((e.detail.value ?? '').replace(',', '.')) || 0)} />
        </IonItem>
      </IonList>
      <FieldError msg={errors.area_m2} />
    </div>
  );
}

export function StepFeatures({ form, set, readOnly }: StepProps) {
  const qty = (t: string) => form.rooms.find((r) => r.tipo === t)?.quantidade ?? 0;
  const setQty = (t: string, v: number) => set('rooms', form.rooms.map((r) => (r.tipo === t ? { ...r, quantidade: v } : r)));
  return (
    <div className="stack">
      <p className="section-title">Cômodos</p>
      <p className="muted">Cada cômodo informado pede uma foto na etapa de fotos.</p>
      <div className="card">
        {ROOM_TYPES.map((r) => (
          readOnly
            ? <p key={r.value}>{r.label}: {qty(r.value)}</p>
            : <Counter key={r.value} label={r.label} value={qty(r.value)} onChange={(v) => setQty(r.value, v)} />
        ))}
      </div>
      <p className="section-title">Características</p>
      <IonList lines="full">
        {FEATURES.map((f) => (
          <IonItem key={f.value}>
            <IonCheckbox checked={!!form.features[f.value]} disabled={readOnly} labelPlacement="start" justify="space-between"
              onIonChange={(e) => set('features', { ...form.features, [f.value as FeatureKey]: e.detail.checked })}>
              {f.label}
            </IonCheckbox>
          </IonItem>
        ))}
      </IonList>
    </div>
  );
}

export function StepLocation({ form, set, errors, readOnly }: StepProps) {
  const [cepMsg, setCepMsg] = useState('');
  async function onCep(v: string) {
    const masked = maskCep(v);
    set('cep', masked);
    setCepMsg('');
    if (!isCep(masked)) return;
    try {
      const r = await lookupCep(masked);
      if (!r) { setCepMsg('CEP não encontrado. Preencha o endereço manualmente.'); return; }
      if (r.logradouro) set('logradouro', r.logradouro);
      if (r.bairro) set('bairro', r.bairro);
      if (r.cidade) set('cidade', r.cidade);
      if (r.estado) set('estado', r.estado);
    } catch {
      setCepMsg('Não conseguimos buscar o CEP agora. Preencha o endereço manualmente.');
    }
  }
  const input = (k: 'logradouro' | 'numero' | 'bairro' | 'cidade' | 'complemento' | 'referencia', label: string) => (
    <>
      <IonItem>
        <IonInput label={label} labelPlacement="stacked" value={form[k]} readonly={readOnly} onIonInput={(e) => set(k, e.detail.value ?? '')} />
      </IonItem>
      <FieldError msg={errors[k]} />
    </>
  );
  return (
    <div className="stack">
      <div className="attention" role="note">O endereço completo, incluindo o número, aparece no anúncio publicado.</div>
      <IonList lines="full">
        <IonItem>
          <IonInput label="CEP" labelPlacement="stacked" inputmode="numeric" value={form.cep} readonly={readOnly} onIonInput={(e) => onCep(e.detail.value ?? '')} />
        </IonItem>
        <FieldError msg={errors.cep || cepMsg} />
        {input('logradouro', 'Rua')}
        {input('numero', 'Número')}
        {input('complemento', 'Complemento (opcional)')}
        {input('bairro', 'Bairro')}
        {input('cidade', 'Cidade')}
        <IonItem>
          <IonSelect label="Estado" labelPlacement="stacked" value={form.estado} disabled={readOnly} interface="action-sheet" cancelText="Cancelar"
            onIonChange={(e) => set('estado', e.detail.value)}>
            {UFS.map((u) => <IonSelectOption key={u} value={u}>{u}</IonSelectOption>)}
          </IonSelect>
        </IonItem>
        <FieldError msg={errors.estado} />
        {input('referencia', 'Ponto de referência (opcional)')}
      </IonList>
    </div>
  );
}

function Money({ label, value, onChange, error }: { label: string; value: string; onChange: (v: string) => void; error?: string }) {
  const parsed = parseBRL(value);
  return (
    <>
      <IonItem>
        <IonInput label={label} labelPlacement="stacked" inputmode="decimal" placeholder="0,00" value={value} onIonInput={(e) => onChange(e.detail.value ?? '')} />
      </IonItem>
      {value && parsed !== null && <p className="muted" style={{ margin: '4px 16px' }}>{formatBRL(parsed)}</p>}
      <FieldError msg={error} />
    </>
  );
}

export function StepValues({ form, set, errors }: StepProps) {
  return (
    <div className="stack">
      <IonList lines="full">
        <Money label="Aluguel por mês (R$)" value={form.aluguel} onChange={(v) => set('aluguel', v)} error={errors.aluguel} />
        <IonItem><IonToggle checked={form.negociavel} onIonChange={(e) => set('negociavel', e.detail.checked)}>Valor negociável</IonToggle></IonItem>
        <IonItem><IonToggle checked={form.condominio_incluido} onIonChange={(e) => set('condominio_incluido', e.detail.checked)}>Condomínio incluso no aluguel</IonToggle></IonItem>
        {!form.condominio_incluido && <Money label="Condomínio por mês (R$, opcional)" value={form.condominio_valor} onChange={(v) => set('condominio_valor', v)} error={errors.condominio_valor} />}
        <IonItem><IonToggle checked={form.iptu_incluido} onIonChange={(e) => set('iptu_incluido', e.detail.checked)}>IPTU incluso no aluguel</IonToggle></IonItem>
        {!form.iptu_incluido && <Money label="IPTU por mês (R$, opcional)" value={form.iptu_valor} onChange={(v) => set('iptu_valor', v)} error={errors.iptu_valor} />}
        <IonItem>
          <IonTextarea label="Outras taxas (opcional)" labelPlacement="stacked" autoGrow placeholder="Ex.: taxa de lixo R$ 20"
            value={form.outras_taxas} onIonInput={(e) => set('outras_taxas', e.detail.value ?? '')} />
        </IonItem>
        <IonItem>
          <IonSelect label="Garantia exigida" labelPlacement="stacked" value={form.garantia} interface="action-sheet" cancelText="Cancelar"
            onIonChange={(e) => set('garantia', e.detail.value)}>
            {GARANTIAS.map((g) => <IonSelectOption key={g.value} value={g.value}>{g.label}</IonSelectOption>)}
          </IonSelect>
        </IonItem>
      </IonList>
    </div>
  );
}

export function StepText({ form, set, errors }: StepProps) {
  return (
    <div className="stack">
      <IonList lines="full">
        <IonItem>
          <IonInput label="Título do anúncio" labelPlacement="stacked" maxlength={300} counter placeholder="Ex.: Casa com 2 quartos e quintal no Centro"
            value={form.titulo} onIonInput={(e) => set('titulo', e.detail.value ?? '')} />
        </IonItem>
        <FieldError msg={errors.titulo} />
        <p className="muted" style={{ margin: '4px 16px' }}>Dica: títulos com pelo menos 20 caracteres explicam melhor o imóvel.</p>
        <IonItem>
          <IonTextarea label="Descrição" labelPlacement="stacked" autoGrow counter maxlength={5000}
            placeholder="Conte como é o imóvel, a vizinhança e o que está incluso."
            value={form.descricao} onIonInput={(e) => set('descricao', e.detail.value ?? '')} />
        </IonItem>
        <FieldError msg={errors.descricao} />
        <p className="muted" style={{ margin: '4px 16px' }}>Dica: descrições com mais de 200 caracteres costumam ajudar os interessados.</p>
        <IonItem>
          <IonTextarea label="Informações extras (opcional)" labelPlacement="stacked" autoGrow
            value={form.extra_info} onIonInput={(e) => set('extra_info', e.detail.value ?? '')} />
        </IonItem>
      </IonList>
    </div>
  );
}

export function Review({ form, missing, photosInfo, goTo, propertyEditable }: {
  form: WizardForm; missing: Missing[]; photosInfo: string; goTo: (step: number) => void; propertyEditable: boolean;
}) {
  const rooms = ROOM_TYPES.map((r) => ({ ...r, q: form.rooms.find((x) => x.tipo === r.value)?.quantidade ?? 0 })).filter((r) => r.q > 0);
  const section = (step: number, title: string, lines: string[], editable = true) => (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>{title}</strong>
        {editable && <IonButton size="small" fill="clear" className="small-action" onClick={() => goTo(step)}>Editar</IonButton>}
      </div>
      {lines.map((l, i) => <p key={i} style={{ margin: '2px 0' }}>{l}</p>)}
    </div>
  );
  return (
    <div className="stack">
      {missing.length > 0 && (
        <div className="attention" role="alert">
          <strong>Para publicar, complete:</strong>
          <ul style={{ margin: '4px 0 0', paddingLeft: 20 }}>
            {missing.map((m) => (
              <li key={m.label}>
                <button type="button" onClick={() => goTo(m.step)} style={{ background: 'none', border: 0, padding: 0, color: 'inherit', textDecoration: 'underline', font: 'inherit', minHeight: 32 }}>
                  {m.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {section(1, 'Imóvel', [`${labelOf(PROPERTY_TYPES, form.tipo)} · ${form.area_m2 ? `${form.area_m2} m²` : 'área não informada'}`], propertyEditable)}
      {section(2, 'Cômodos e características', [
        rooms.length ? rooms.map((r) => `${r.q} ${r.label.toLowerCase()}`).join(', ') : 'Nenhum cômodo informado',
        FEATURES.filter((f) => form.features[f.value]).map((f) => f.label).join(', ') || 'Nenhuma característica marcada',
      ], propertyEditable)}
      {section(3, 'Localização', [
        form.logradouro ? `${form.logradouro}, ${form.numero || 's/n'}` : 'Endereço não informado',
        [form.bairro, form.cidade && `${form.cidade} – ${form.estado}`, form.cep && `CEP ${form.cep}`].filter(Boolean).join(' · '),
      ], propertyEditable)}
      {section(4, 'Fotos e vídeo', [photosInfo])}
      {section(5, 'Valores', [
        parseBRL(form.aluguel) ? `${formatBRL(parseBRL(form.aluguel))}/mês${form.negociavel ? ' (negociável)' : ''}` : 'Aluguel não informado',
        `Condomínio: ${form.condominio_incluido ? 'incluso' : parseBRL(form.condominio_valor) ? formatBRL(parseBRL(form.condominio_valor)) : '—'} · IPTU: ${form.iptu_incluido ? 'incluso' : parseBRL(form.iptu_valor) ? formatBRL(parseBRL(form.iptu_valor)) : '—'}`,
        `Garantia: ${labelOf(GARANTIAS, form.garantia)}`,
      ])}
      {section(6, 'Anúncio', [form.titulo || 'Sem título', form.descricao ? `${form.descricao.slice(0, 120)}${form.descricao.length > 120 ? '…' : ''}` : 'Sem descrição'])}
    </div>
  );
}
