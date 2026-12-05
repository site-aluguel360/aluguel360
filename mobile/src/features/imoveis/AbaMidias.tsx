import { useIonAlert } from '@ionic/react';
import { Camera, Star, Trash2, Video } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { mediaApi } from '../../api/services';
import type { Listing, Media, MediaThumb } from '../../api/types';
import { checkFile, preparePhoto } from '../../domain/media';

/** /listings/mine/ não traz nome nem data das mídias; eles vêm de /media/. */
async function detalhesDe(anuncio: string): Promise<Media[]> {
  const todas: Media[] = [];
  let next: string | null = null;
  for (let i = 0; i < 5; i++) { // no máximo 55 mídias por conta
    const pagina: Awaited<ReturnType<typeof mediaApi.list>> = await mediaApi.list(next);
    todas.push(...pagina.results);
    next = pagina.next;
    if (!next) break;
  }
  return todas.filter((m) => m.listing === anuncio);
}

export interface Executar {
  (nome: string, fn: (progresso: (texto: string) => void) => Promise<string>): Promise<void>;
}

/** Aba "Mídias" do mockup: galeria de fotos (capa, remover, adicionar) e vídeo tour. */
export function AbaMidias({ l, imovel, parado, ocupado, executar, avisar }: {
  l: Listing; imovel: string | null | undefined; parado: boolean; ocupado: string; executar: Executar; avisar: (t: string) => void;
}) {
  const [alert] = useIonAlert();
  const [detalhes, setDetalhes] = useState<Media[]>([]);
  const entradaFotos = useRef<HTMLInputElement>(null);
  const entradaVideo = useRef<HTMLInputElement>(null);
  const versao = l.medias.map((m) => m.id).join();

  useEffect(() => {
    let vivo = true;
    // Sem os detalhes a galeria continua funcionando, só com nomes genéricos.
    detalhesDe(l.id).then((m) => { if (vivo) setDetalhes(m); }).catch(() => undefined);
    return () => { vivo = false; };
  }, [l.id, versao]);

  const info = (id: string) => detalhes.find((d) => d.id === id);
  const fotos = l.medias.filter((m) => m.tipo === 'FOTO')
    .sort((a, b) => (info(a.id)?.created_at ?? '').localeCompare(info(b.id)?.created_at ?? ''));
  const video = l.medias.find((m) => m.tipo === 'VIDEO');
  const nomeDe = (m: MediaThumb, i: number) => info(m.id)?.nome || `Foto ${i + 1}`;

  const escolhidos = (e: ChangeEvent<HTMLInputElement>) => { const f = Array.from(e.target.files ?? []); e.target.value = ''; return f; };
  const ids = { property: imovel, listing: l.id };

  function adicionar(arquivos: File[]) {
    void executar('fotos', async (progresso) => {
      let enviadas = 0;
      for (const arquivo of arquivos) {
        const { blob, name } = await preparePhoto(arquivo);
        const problema = checkFile({ name, type: blob.type || arquivo.type, size: blob.size }, 'FOTO');
        if (problema) return problema;
        const numero = fotos.length + enviadas + 1;
        const nova = await mediaApi.upload(blob, name, 'FOTO', ids, `Foto ${numero}`, (p) => progresso(`${Math.round(p * 100)}%`));
        if (!fotos.length && !enviadas) await mediaApi.setHighlight(nova.id);
        enviadas++;
      }
      return enviadas === 1 ? 'Foto adicionada ao anúncio!' : `${enviadas} fotos adicionadas ao anúncio!`;
    });
  }

  const definirCapa = (m: MediaThumb, nome: string) => void executar('capa', async () => {
    await mediaApi.setHighlight(m.id);
    return `"${nome}" definida como capa!`;
  });

  const confirmar = (titulo: string, fn: () => Promise<string>) => alert({
    header: titulo,
    message: 'O arquivo é apagado do anúncio e não pode ser recuperado.',
    buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: 'Remover', role: 'destructive', handler: () => { void executar('remover', fn); } }],
  });

  function removerFoto(m: MediaThumb, nome: string) {
    if (fotos.length <= 1) return avisar('O anúncio precisa manter pelo menos 1 foto.');
    void confirmar(`Remover "${nome}"?`, async () => {
      await mediaApi.remove(m.id);
      if (m.is_highlight) await mediaApi.setHighlight(fotos.find((x) => x.id !== m.id)!.id);
      return `Mídia "${nome}" removida!`;
    });
  }

  function enviarVideo(arquivo: File) {
    const problema = checkFile(arquivo, 'VIDEO');
    if (problema) return avisar(problema);
    void executar('video', async (progresso) => {
      await mediaApi.upload(arquivo, arquivo.name || 'video.mp4', 'VIDEO', ids, 'Vídeo Tour', (p) => progresso(`${Math.round(p * 100)}%`));
      return 'Vídeo Tour anexado ao anúncio!';
    });
  }

  const duracao = video ? (info(video.id) as { duracao_segundos?: number | null } | undefined)?.duracao_segundos : null;

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-xs font-bold text-brand">
            Mídias do Anúncio ({fotos.length} foto{fotos.length === 1 ? '' : 's'}{video ? ' • 1 vídeo' : ''})
          </h3>
          <p className="text-[10px] text-soft">Toque em “Definir capa” para destacar ou adicione novas fotos</p>
        </div>
        <button type="button" disabled={parado} onClick={() => entradaFotos.current?.click()}
          className="h-8 px-2.5 rounded-full bg-brand text-white text-[10px] font-bold flex items-center gap-1 shrink-0 disabled:opacity-60">
          <Camera className="w-3 h-3 text-teal" /> {ocupado.startsWith('fotos') ? ocupado.slice(6) || '…' : '+ Foto'}
        </button>
        <input ref={entradaFotos} type="file" hidden multiple data-papel="fotos" accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
          onChange={(e) => { const f = escolhidos(e); if (f.length) adicionar(f); }} />
      </div>

      {!fotos.length && <p className="text-[11px] text-soft text-center py-4">Nenhuma foto neste anúncio.</p>}
      <ul className="grid grid-cols-2 gap-2 m-0 p-0 list-none">
        {fotos.map((m, i) => {
          const nome = nomeDe(m, i);
          return (
            <li key={m.id} className={`rounded-[12px] overflow-hidden !border bg-canvas flex flex-col ${m.is_highlight ? 'border-brand ring-1 ring-brand/30' : 'border-gray-200'}`}>
              <div className="relative h-24 w-full bg-gray-200">
                <img src={m.thumbnail_url ?? m.url_optimized ?? ''} alt={nome} loading="lazy" className="w-full h-full object-cover" />
                {m.is_highlight ? (
                  <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-brand text-teal text-[9px] font-bold flex items-center gap-0.5">
                    <Star className="w-2.5 h-2.5 fill-teal" /> Capa
                  </span>
                ) : (
                  <button type="button" disabled={parado} onClick={() => definirCapa(m, nome)}
                    className="absolute top-1.5 left-1.5 px-2 py-1 rounded-full bg-white/95 text-brand text-[9px] font-bold shadow">Definir capa</button>
                )}
                <button type="button" disabled={parado} onClick={() => removerFoto(m, nome)} aria-label={`Remover ${nome}`}
                  className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-white/95 text-coral flex items-center justify-center shadow">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
              <div className="px-2 py-1.5 bg-white flex items-center justify-between gap-1">
                <span className="text-[10px] font-semibold text-ink truncate">{nome}</span>
                <span className="text-[9px] text-soft shrink-0">#{i + 1}</span>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="pt-1 !border-t border-gray-100">
        <button type="button" disabled={parado}
          onClick={() => (video ? void confirmar('Remover o vídeo?', async () => { await mediaApi.remove(video.id); return 'Vídeo Tour removido do anúncio'; }) : entradaVideo.current?.click())}
          className={`w-full p-2.5 rounded-[12px] !border flex items-center justify-between gap-2 text-left disabled:opacity-60 ${video ? 'bg-brand border-brand text-white' : 'bg-ice/35 border-teal text-brand'}`}>
          <span className="flex items-center gap-2.5 min-w-0">
            <span className={`w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 ${video ? 'bg-teal text-brand' : 'bg-brand text-white'}`}><Video className="w-4 h-4" /></span>
            <span className="min-w-0">
              <span className="block text-xs font-bold truncate">
                {ocupado.startsWith('video') ? `Enviando ${ocupado.slice(6)}` : video ? `${info(video.id)?.nome || 'Vídeo Tour'} ✓` : 'Adicionar Vídeo Tour'}
              </span>
              <span className={`block text-[10px] truncate ${video ? 'text-ice' : 'text-soft'}`}>
                {video ? `${duracao ? `${duracao}s • ` : ''}Toque para remover vídeo` : 'Destaque na galeria do anúncio'}
              </span>
            </span>
          </span>
          <span className="px-2 py-0.5 rounded-full bg-teal text-brand text-[9px] font-bold shrink-0">{video ? 'Ativo' : 'Recomendado'}</span>
        </button>
        <input ref={entradaVideo} type="file" hidden accept="video/mp4,video/quicktime" onChange={(e) => { const [f] = escolhidos(e); if (f) enviarVideo(f); }} />
      </div>
    </>
  );
}
