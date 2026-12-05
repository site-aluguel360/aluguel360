import { IonContent, IonPage } from '@ionic/react';
import { Mail, MessageSquare, Phone, Send, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { DemoDataNote } from '../../components/DemoDataNote';
import { LoadingList, OfflineBanner } from '../../components/States';
import { titleOf } from '../../domain/media';
import { useOnline } from '../../hooks/useOnline';
import type { Lead, LeadChannel } from '../../mocks/engagement';
import { leadsStore, useLeads } from '../../state/leadsStore';
import { useListings } from '../../state/listingsStore';
import { cartao, useAviso } from '../../ui/mk';

const CANAL: Record<LeadChannel, { rotulo: string; Icone: LucideIcon; cor: string }> = {
  whatsapp: { rotulo: 'WhatsApp', Icone: Phone, cor: 'bg-wa/15 text-waink' },
  chat: { rotulo: 'Chat Interno', Icone: MessageSquare, cor: 'bg-brand/10 text-brand' },
  email: { rotulo: 'E-mail', Icone: Mail, cor: 'bg-gray-100 text-soft' },
};
const FILTROS = [['todos', 'Todos'], ['nao-lidos', 'Não lidos'], ['whatsapp', 'WhatsApp'], ['chat', 'Chat Interno'], ['email', 'E-mail']] as const;
const FILEIRA = 'px-4 flex gap-1.5 overflow-x-auto [scrollbar-width:none]';

/** "Aba Interessados" do mockup. Os contatos são simulados (ver mocks/engagement.ts). */
export default function Leads() {
  const online = useOnline();
  const { items, status } = useListings();
  const leads = useLeads(items);
  const [imovel, setImovel] = useState('ALL');
  const [canal, setCanal] = useState<(typeof FILTROS)[number][0]>('todos');
  const [aberto, setAberto] = useState<string | null>(null);

  const conversa = leads.find((l) => l.id === aberto);

  const visiveis = leads.filter((l) => (imovel === 'ALL' || l.listingId === imovel)
    && (canal === 'todos' || (canal === 'nao-lidos' ? l.naoLido : l.canal === canal)));
  const naoLidos = leads.filter((l) => l.naoLido).length;

  const topo = (
    <>
      <div className="bg-brand pt-topo pb-4 px-4 rounded-b-[22px] shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-bold text-white">Interessados</h1>
          <span className="px-2.5 py-0.5 rounded-full bg-teal text-brand text-[11px] font-bold">{naoLidos} não lidos</span>
        </div>
        <p className="text-[11px] text-ice mt-0.5">Central unificada de WhatsApp, Chat e E-mail</p>
      </div>
      <div className="bg-canvas pt-3 pb-1 space-y-2.5">
        {items.length > 1 && (
          <div className={FILEIRA} role="group" aria-label="Filtrar por imóvel">
            {[['ALL', 'Todos os imóveis'], ...items.map((l) => [l.id, titleOf(l)])].map(([id, nome]) => (
              <button key={id} type="button" aria-pressed={imovel === id} onClick={() => setImovel(id)}
                className={`shrink-0 max-w-44 truncate px-3 py-1.5 rounded-full text-[10px] font-semibold !border ${imovel === id ? 'bg-teal text-brand border-teal !font-bold' : 'bg-white text-soft border-gray-200'}`}>
                {nome}
              </button>
            ))}
          </div>
        )}
        <div className={FILEIRA} role="group" aria-label="Filtrar por canal">
          {FILTROS.map(([id, nome]) => (
            <button key={id} type="button" aria-pressed={canal === id} onClick={() => setCanal(id)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold !border ${canal === id ? 'bg-brand text-white border-brand' : 'bg-white text-soft border-gray-200'}`}>
              {nome}
            </button>
          ))}
        </div>
      </div>
    </>
  );

  // Uma única IonPage: trocar de página dentro da mesma rota deixa o Ionic com a tela em branco.
  return (
    <IonPage className="mk">
      {conversa ? <Conversa lead={conversa} voltar={() => setAberto(null)} /> : (
        <>
          {topo}
          <OfflineBanner show={!online} />
          <IonContent className="mk-canvas">
            <div className="px-4 pt-2 pb-8 space-y-2.5">
              <DemoDataNote />
              {status === 'loading' && <LoadingList rows={3} />}
              {status !== 'loading' && !visiveis.length && <div className="text-center py-10 text-xs text-soft">Nenhum contato encontrado para este filtro.</div>}
              {visiveis.map((l) => {
                const c = CANAL[l.canal];
                return (
                  <button key={l.id} type="button" onClick={() => { leadsStore.ler(l.id); setAberto(l.id); }}
                    aria-label={`${l.naoLido ? 'Não lido. ' : ''}${l.nome}, sobre ${l.listingTitulo}`}
                    className={`${cartao} w-full p-3.5 flex items-start gap-3 text-left`}>
                    <span className="relative shrink-0">
                      <span className="w-10 h-10 rounded-full bg-ice text-brand font-bold text-xs flex items-center justify-center">{l.iniciais}</span>
                      {l.naoLido && <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-teal !border-2 border-white" />}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-ink truncate">{l.nome}</span>
                        <span className="text-[10px] text-soft shrink-0">{l.quando}</span>
                      </span>
                      <span className="flex items-center gap-1.5 mt-0.5">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1 shrink-0 ${c.cor}`}><c.Icone className="w-2.5 h-2.5" /> {c.rotulo}</span>
                        <span className="text-[10px] text-soft truncate">{l.listingTitulo}</span>
                      </span>
                      <span className={`text-xs mt-1.5 line-clamp-2 ${l.naoLido ? 'font-semibold text-ink' : 'text-soft'}`}>{l.mensagens[l.mensagens.length - 1]?.texto}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </IonContent>
        </>
      )}
    </IonPage>
  );
}

/** A resposta fica só no aparelho: não há endpoint para enviá-la, e a tela diz isso. */
function Conversa({ lead, voltar }: { lead: Lead; voltar: () => void }) {
  const avisar = useAviso();
  const [texto, setTexto] = useState('');
  function enviar() {
    if (!texto.trim()) return;
    leadsStore.enviar(lead.id, texto.trim());
    setTexto('');
    avisar('Demonstração: a resposta ainda não é enviada ao interessado.');
  }
  return (
    <>
      <div className="bg-brand pt-topo pb-3.5 px-4 flex items-center gap-3 text-white shadow-sm">
        <button type="button" onClick={voltar} aria-label="Voltar para os interessados" className="px-2.5 py-1 rounded-full bg-ice text-ink text-xs font-bold">&lt;&lt;</button>
        <span className="w-8 h-8 rounded-full bg-teal text-brand font-bold text-xs flex items-center justify-center shrink-0">{lead.iniciais}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold truncate">{lead.nome}</span>
          <span className="block text-[10px] text-ice truncate">{lead.listingTitulo}</span>
        </span>
      </div>
      <IonContent className="mk-canvas">
        <div className="p-4 space-y-3">
          <DemoDataNote text="Conversa de demonstração. O envio de respostas depende de um recurso que a API ainda não oferece." />
          {lead.mensagens.map((m) => {
            const minha = m.autor === 'proprietario';
            return (
              <div key={m.id} className={`flex flex-col max-w-[82%] ${minha ? 'ml-auto items-end' : 'mr-auto items-start'}`}>
                <div className={`px-3.5 py-2.5 rounded-[16px] text-xs leading-relaxed shadow-sm ${minha ? 'bg-brand text-white rounded-br-sm' : 'bg-white text-ink rounded-bl-sm'}`}>{m.texto}</div>
                <span className="text-[9px] text-soft mt-1 px-1">{m.quando}</span>
              </div>
            );
          })}
        </div>
      </IonContent>
      <form className="p-3 bg-white !border-t border-gray-200 flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); enviar(); }}>
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escreva uma resposta..." aria-label="Resposta ao interessado"
          className="flex-1 min-w-0 px-3.5 py-2 text-xs rounded-full !border border-brand" />
        <button type="submit" aria-label="Enviar resposta" className="w-9 h-9 rounded-full bg-brand text-white flex items-center justify-center shrink-0"><Send className="w-4 h-4" /></button>
      </form>
    </>
  );
}
