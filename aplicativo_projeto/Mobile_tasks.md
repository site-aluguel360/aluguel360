# DJANGO_TASKS — Plano de Implementação Executável
## App Mobile Aluguel360 Proprietário (consome a API Django)

> **NOTA SOBRE O NOME:** o arquivo mantém o nome `DJANGO_TASKS.md` por pedido, mas descreve o **app mobile** que consome a API Django. Já existe um `mds/DJANGO_TASKS.md` do backend (concluído até a Fase 3). Este arquivo **não deve sobrescrevê-lo**: salve como `mds/MOBILE_TASKS.md` ou arquive o antigo antes (decisão D-00).

> **LEIA ANTES DE QUALQUER AÇÃO:**
> 1. Leia `mds/CONSTITUTION.md` integralmente
> 2. Leia a seção da fase correspondente neste arquivo
> 3. Declare a tarefa que está iniciando, arquivos, dependências e critério de conclusão
> 4. Ao concluir cada tarefa, atualize o status **somente após** executar a verificação
> 5. Ao concluir cada FASE, execute o checkpoint e **aguarde autorização**
>
> **Estado atual:** PLANEJAMENTO. Nenhuma linha de código do app existe. Nenhum APK será gerado.

**Legenda:** `[PENDENTE]` `[EM PROGRESSO]` `[CONCLUÍDA]` `[BLOQUEADA]`
**Etiquetas:** CONFIRMADO · PROPOSTA · PENDENTE · NÃO SUPORTADO · FORA DO MVP
**Estimativa relativa:** P (pequena) · M (média) · G (grande). Não há base para horas.

---

# PARTE A — RELATÓRIO DE DESCOBERTA (Fase 0 já executada por leitura)

> Método: leitura do código do backend (`backend/aluguel360_mobile_api/`), do frontend web (`src/`), dos documentos em `mds/` e `auditorias_md/`, do documento de produto e do mockup da Home.
> **Limite:** o backend **não foi executado** nesta análise (sem Docker no ambiente). Tudo marcado CONFIRMADO vem do código; T-0.2.1 revalida contra a API rodando.

## A.1 Respostas às perguntas do documento de produto (§17)

| Pergunta | Resposta | Etiqueta |
|---|---|---|
| Qual API o app consome? | A API Django em `backend/aluguel360_mobile_api`, prefixo `/api/v1/`. Há Swagger em `/api/docs/` | CONFIRMADO |
| Existe repositório mobile? | **Não.** Só existe o web (React 18 + Vite). Nenhum código React Native/Expo | CONFIRMADO |
| Login com a mesma conta do site? | Sim: o web usa a mesma API Django (`src/lib/api.js`) | CONFIRMADO |
| Há refresh de JWT? | Sim, com **rotação + blacklist** (o novo refresh deve ser salvo) | CONFIRMADO |
| Existe endpoint de mensagens/interessados? | **Não.** Só há plano em `proximas_expansoes_backend_mensageria.md` ("nenhuma rota implementada") | NÃO SUPORTADO |
| Notificações persistidas? | Sim (model + listar/ler/ler-todas). **Quase nada as cria** (ver A.4) | CONFIRMADO |
| Cadastro de imóvel e anúncio: operação única ou separada? | **Separada:** `POST /properties/` depois `POST /listings/` com `property` | CONFIRMADO |
| Status de anúncio implementados? | `RASCUNHO, PUBLICADO, PAUSADO, EXPIRADO, ALUGADO` (**sem "em análise"**) | CONFIRMADO |
| Rascunho salvo no servidor? | Sim (Property e Listing aceitam campos vazios com status `RASCUNHO`) | CONFIRMADO |
| Upload direto do app? | Sim: `POST /media/` multipart, storage **local** (Cloudinary não ativo) | CONFIRMADO |

## A.2 Matriz de Integração (verificada no código)

Todas as rotas abaixo têm prefixo `/api/v1/`. "Bearer" = `Authorization: Bearer <access>`.

| Domínio | Tela/fluxo do app | Endpoint real | Método | Auth | Payload / resposta | Situação |
|---|---|---|---|---|---|---|
| Login | Entrar | `/auth/login/` | POST | Pública (10/min/IP) | `{email, senha}` → `{access_token, refresh_token, user{id,nome,email,role,avatar_url}}` | CONFIRMADO |
| Refresh | (interno) | `/auth/token/refresh/` | POST | Pública | `{refresh}` → `{access, refresh}` (rotaciona) | CONFIRMADO |
| Logout | Sair | `/auth/logout/` | POST | Bearer | `{refresh_token}` → `{message}`; 400 se token inválido | CONFIRMADO |
| Recuperar | Esqueci senha | `/auth/forgot-password/` | POST | Pública (3/h/IP) | `{email}` → `{message}` (resposta idêntica exista ou não) | CONFIRMADO |
| Recuperar | Código | `/auth/verify-otp/` | POST | Pública (10/h/IP) | `{email, codigo(6)}` → `{message}` ou 400 `{error}` | CONFIRMADO |
| Recuperar | Nova senha | `/auth/reset-password/` | POST | Pública | `{email, codigo, nova_senha(≥8), confirmar_nova_senha}` | CONFIRMADO |
| Push | Registrar aparelho | `/auth/devices/register/` | POST | Bearer | `{token, platform: ios\|android, device_name}` | CONFIRMADO |
| Push | Remover aparelho | `/auth/devices/{uuid}/` | DELETE | Bearer | 204/404 (o `id` do device **não é devolvido** no registro) | CONFIRMADO |
| Perfil | Meus dados | `/users/me/` | GET | Bearer | `{id,nome,email,telefone,data_nascimento,avatar_url,role,email_verificado,created_at,addresses[]}` | CONFIRMADO |
| Perfil | Editar | `/users/me/` | PATCH | Bearer | somente `nome, telefone, data_nascimento` | CONFIRMADO |
| Perfil | Excluir conta | `/users/me/` | DELETE | Bearer | soft delete (desativa e anonimiza e-mail) | CONFIRMADO |
| Resumo | Home | `/users/me/stats/` | GET | Bearer | `{imoveis_cadastrados, imoveis_publicados, imoveis_alugados, imoveis_rascunho, anuncios_ativos, total_visualizacoes, total_favoritos, quality_score_medio}` | CONFIRMADO (com ressalvas — A.3) |
| Endereços | Perfil | `/users/me/addresses/` (+`{id}/`) | GET/POST/PATCH/DELETE | Bearer | `{cep,logradouro,numero,bairro,cidade,estado,complemento,is_primary}` | CONFIRMADO |
| Sessões | Segurança | `/users/me/sessions/` (+`{id}/`) | GET / DELETE | Bearer | lista; DELETE desativa | CONFIRMADO |
| Carteira | Lista/Home | `/listings/mine/` | GET | Bearer | paginado por cursor; itens no formato **Detail** (inclui `status`, `medias`, `property_address`…). Sem `property` id | CONFIRMADO (ressalvas A.3) |
| Anúncio | Detalhe | `/listings/{id}/` | GET | Pública p/ PUBLICADO; **só PUBLICADO é encontrado** | ver A.3 sobre rascunhos/pausados | **PENDENTE verificar** (T-0.2.1) |
| Anúncio | Criar | `/listings/` | POST | Bearer | `{property, titulo, descricao, extra_info, aluguel, negociavel, condominio_valor, condominio_incluido, iptu_valor, iptu_incluido, outras_taxas, garantia}`; nasce `RASCUNHO` | CONFIRMADO |
| Anúncio | Editar | `/listings/{id}/` | PATCH | Bearer (dono) | mesmos campos | CONFIRMADO |
| Anúncio | Publicar | `/listings/{id}/publish/` | POST | Bearer (dono) | define `PUBLICADO`, `published_at`, `expires_at=+90d`; **sem validação** | CONFIRMADO |
| Anúncio | Pausar | `/listings/{id}/pause/` | POST | Bearer (dono) | define `PAUSADO` | CONFIRMADO |
| Anúncio | Encerrar | `/listings/{id}/` | DELETE | Bearer (dono) | define `EXPIRADO` | CONFIRMADO |
| Imóvel | Listar | `/properties/` | GET | Bearer | cursor; `{id,tipo,area_m2,cep,logradouro,numero,bairro,cidade,estado,complemento,referencia,features,status,rooms[],created_at,updated_at}` | CONFIRMADO |
| Imóvel | Criar/Editar | `/properties/` · `/properties/{id}/` | POST/PATCH | Bearer | idem; `status` read-only; `rooms` **substitui todos** os cômodos | CONFIRMADO |
| Imóvel | Remover | `/properties/{id}/` | DELETE | Bearer | soft delete | CONFIRMADO |
| Mídia | Enviar | `/media/` | POST | Bearer (30/h/usuário) | multipart: `file, tipo, property, listing, nome` → Media | CONFIRMADO |
| Mídia | Listar | `/media/` | GET | Bearer | mídias do usuário (paginação padrão) | CONFIRMADO |
| Mídia | Editar | `/media/{id}/` | PATCH | Bearer | `nome, ordem, is_highlight, property, listing…` | CONFIRMADO |
| Mídia | Capa | `/media/{id}/set_highlight/` | POST | Bearer | só FOTO | CONFIRMADO |
| Mídia | Remover | `/media/{id}/` | DELETE | Bearer | apaga arquivo e registro | CONFIRMADO |
| Mídia | Quota | `/media/quota/` | GET | Bearer | `{fotos_count,videos_count,total_mb_used,total_mb_limit,usage_percent,available_mb}` | CONFIRMADO |
| Atividades | Lista | `/notifications/` | GET | Bearer | cursor; `{id,tipo,titulo,mensagem,data,lida,created_at}` | CONFIRMADO |
| Atividades | Ler uma | `/notifications/{id}/read/` | PATCH | Bearer | marca `lida` | CONFIRMADO |
| Atividades | Ler todas | `/notifications/read-all/` | POST | Bearer | `{updated: n}` | CONFIRMADO |
| Mensagens | Interessados | — | — | — | **não existe** | NÃO SUPORTADO |
| Avatar | Foto de perfil | — | — | — | `avatar_url` é read-only; sem upload | NÃO SUPORTADO |
| Senha | Trocar logado | — | — | — | só reset por OTP | NÃO SUPORTADO |
| Vídeo | Duração | — | — | — | sem validação de duração no servidor | NÃO SUPORTADO |
| Geocodificação | Ponto no mapa | — | — | — | `Property.location` não é gravável pela API; sem ViaCEP no backend | NÃO SUPORTADO |

## A.3 Achados críticos (impactam o app)

| # | Achado | Evidência | Impacto | Tratamento |
|---|---|---|---|---|
| F-01 | **"Em análise" não existe.** O mockup tem segmento "Em análise", chip "Em análise" e aviso "1 anúncio precisa de revisão". `publish` publica direto, sem moderação | `listings/models.py` `ListingStatus`; `views.py` `publish` | Home e filtros do mockup não podem ser fiéis aos dados | D-01 |
| F-02 | **Anúncio não informa o `id` do Property** (serializer de leitura) e Property não lista anúncios | `ListingDetailSerializer.fields`; `PropertySerializer.fields` | Impossível ligar Imóvel↔Anúncio na leitura; "carteira de imóveis" vs "anúncios" ambígua | D-02, **BR-01** |
| F-03 | `GET /listings/mine/` usa o serializer **Detail** (pois `action='mine'`, não `'list'`) e não há filtro por `status` | `get_serializer_class`; `ListingFilter` | Resposta pesada; filtro por situação precisa ser local | T-4.x |
| F-04 | `GET /listings/{id}/` filtra `status=PUBLICADO` para a ação `retrieve`; rascunho/pausado do dono podem retornar 404; além disso, cada GET **incrementa `views_count`** (inflaria views do próprio dono) | `get_queryset` só filtra por dono em `mine/create/update/...` | Detalhe de rascunho/pausado pode falhar; contador de visualização polui | **PENDENTE verificar em T-0.2.1**; se confirmado → **BR-02**; alternativa: montar o detalhe a partir dos dados de `mine/` |
| F-05 | `Property.status` é read-only e nunca vira `ATIVO` pela API; `stats.imoveis_rascunho` conta todos os imóveis; `imoveis_cadastrados` conta imóveis **inclusive removidos** (sem filtro `deleted_at`) | `PropertySerializer`; `StatsView` | Totais da Home não confiáveis | D-03, **BR-03** |
| F-06 | `publish` não valida nada; `PropertySerializer`/`ListingWriteSerializer` aceitam vazio (tipo `OUTRO`, área 0, aluguel 0) | serializers | Anúncio incompleto pode ser publicado | Validação local (T-5.4.x), **BR-04** (recomendado) |
| F-07 | `publish` aceita **qualquer** status de origem (inclusive `ALUGADO`) e não há ação para marcar `ALUGADO` | `publish` | "Reativar/Renovar" = publish; "Alugado" só aparece, não é gerado pelo app | Restringir botões no app |
| F-08 | **Refresh rotaciona e coloca o antigo em blacklist**; o web só salva o `access` | `SIMPLE_JWT`; `src/lib/api.js` | Segunda renovação falharia | Art. V.4 da Constituição |
| F-09 | **Envelope duplo** em listas paginadas e **3 formatos de erro** | `common/pagination.py`, `renderers.py`, `exceptions.py`, views | Cliente HTTP precisa normalizar | Art. V.3 |
| F-10 | **IDOR em mídia:** `property` e `listing` são graváveis no `MediaSerializer` sem checar posse | `media/serializers.py` | Usuário poderia anexar mídia a anúncio alheio (risco de segurança no backend) | **BR-05** (segurança; app envia só IDs próprios) |
| F-11 | Limites de mídia são **por usuário** (50 fotos, 5 vídeos, 1 GB, 30 uploads/h), não por anúncio | `media/views.py` | 2º/3º anúncio pode estourar limite; 30 uploads/h limita cadastros em sequência | Pré-checar `/media/quota/`, mensagem clara (T-5.3.x) |
| F-12 | Backend **não exige fotos por cômodo**; a regra existe só no web (slots) | `CadastroImovel.jsx` | Regra de produto precisa ser replicada no app | D-05 |
| F-13 | Mídia não tem campo de cômodo | `media/models.py` | Associação foto↔cômodo só via `nome` | D-05 |
| F-14 | **Notificações quase nunca são criadas**: só a task `send_push_notification` (tipo `SISTEMA`) as cria; nada gera `NOVO_FAVORITO`, `NOVA_MENSAGEM`, `ANUNCIO_EXPIRADO` | grep em `apps/` | Aba Atividades pode ficar vazia em produção | D-06; estado vazio é prioritário |
| F-15 | Celery está **desabilitado** nas settings ("tarefas síncronas") e as tasks de expiração/qualidade são funções comuns | `settings/base.py`, `listings/tasks.py` | Anúncios podem **nunca expirar** automaticamente | Registrar como risco R-04; app não depende disso |
| F-16 | Usuários nascem `INQUILINO`; não há rota para virar `PROPRIETARIO`; a API não checa papel | `users/models.py`, `RegisterSerializer` | "App do proprietário" aberto a qualquer conta | D-04 |
| F-17 | Rate limit de login/registro é por **IP** | `authentication/views.py` | Redes móveis (IP compartilhado) podem receber 429 sem culpa do usuário | Tratar 429 amigavelmente |
| F-18 | OTP: `verify-otp` e `reset-password` **ambos consomem tentativa** (máx. 3) | `OtpToken.is_valid` | Fluxo verificar→redefinir usa 2 das 3 tentativas; erros de digitação esgotam rápido | Tela de OTP orienta e limita reenvio; considerar **BR-06** |
| F-19 | `GET /listings/{id}/` público devolve **endereço completo com número**; `ListingDetailSerializer` não esconde nada | `get_property_address` | Privacidade (D-11); no app do dono é aceitável, mas é decisão de produto para o público | Apenas registrar (fora do app) |
| F-20 | Cursor pagination ordena por `-published_at`; rascunhos têm `published_at` **nulo** | `ListingViewSet.ordering` | Possível ordem instável/itens omitidos entre páginas | **Verificar em T-0.2.1**; se falhar → **BR-07** |
| F-21 | URLs de mídia são montadas com o host da requisição | `MediaSerializer._absolute_url` | Em emulador (`10.0.2.2`) a URL volta com esse host; em produção depende de proxy | Usar URL como recebida; ALLOWED_HOSTS deve aceitar o host |
| F-22 | `Listing.messages_count` existe mas **nunca é incrementado** | grep | O "3" do mockup não tem fonte | Art. V.2 — não exibir |
| F-23 | Inconsistência de versão Python no backend (Constituição do backend: 3.13; tasks/README: 3.12; Dockerfile: 3.13) | docs do backend | Não afeta o app; afeta quem sobe a API local | Registrar R-08 |

## A.4 Estados e transições (derivados do código)

**Anúncio (`Listing.status`)** — CONFIRMADO

| De \ Ação | Resultado | Como |
|---|---|---|
| (criação) | `RASCUNHO` | `POST /listings/` |
| qualquer | `PUBLICADO` (+`published_at`, +`expires_at` 90 dias) | `POST …/publish/` |
| qualquer | `PAUSADO` | `POST …/pause/` |
| qualquer | `EXPIRADO` | `DELETE …/` ou task de expiração (se rodar) |
| qualquer | `ALUGADO` | **nenhuma ação na API** |

Mapeamento de rótulos e botões **PROPOSTA** (o app restringe o que o servidor permite):

| Situação | Rótulo | Cor + texto | Ações oferecidas pelo app |
|---|---|---|---|
| `RASCUNHO` | Rascunho | cinza | Continuar cadastro · Remover |
| `PUBLICADO` | Publicado | verde | Editar · Pausar · Encerrar |
| `PAUSADO` | Pausado | âmbar | Editar · Reativar (`publish`) · Encerrar |
| `EXPIRADO` | Expirado | cinza/âmbar | Renovar (`publish`) · Remover |
| `ALUGADO` | Alugado | azul-esverdeado | Somente consulta (nenhuma ação suportada) |

**Imóvel (`Property.status`)**: `RASCUNHO, ATIVO, INATIVO, ALUGADO` — pela API só nasce `RASCUNHO`; `INATIVO` após remover. O app **não** mostra status de imóvel ao usuário no MVP além de "Removido" (inexistente na lista) — CONFIRMADO que não há transição para `ATIVO`.

## A.5 Mapeamento do formulário (regras já existentes no web — CONFIRMADO)

- **Tipos:** `CASA, APARTAMENTO, KITNET, COMODO, OUTRO`
- **Cômodos (`rooms[].tipo`):** `quartos, suites, banheiros, salas, garagem, varandas, outros` com `quantidade`
- **Características (`features`, JSON):** `pets, condominio, suite, mobiliado, iptu, portaria, escolas, transporte` (booleanos)
- **Garantia:** `CAUCAO, FIADOR, SEM_GARANTIA, SEGURO_FIANCADO`
- **Valores:** `aluguel`, `negociavel`, `condominio_valor/incluido`, `iptu_valor/incluido`, `outras_taxas` (decimal, moeda BRL)
- **Endereço:** `cep, logradouro, numero, bairro, cidade, estado(UF), complemento, referencia` — consulta de CEP é **ViaCEP no cliente** (`src/lib/viacep.js`), não no backend
- **Slots de foto (web):** "Capa"; casa → "Fachada"; apartamento → "Fachada do Prédio" + "Entrada/Portaria"; + **1 foto por unidade de cada cômodo** (ex.: 3 quartos → Quarto 1, 2, 3). Vídeo opcional.

## A.6 Análise do mockup (Home)

Estrutura (de cima para baixo): cabeçalho (logo + nome + sino) → data + "Olá, proprietário!" + subtítulo → cartão verde-escuro "Minha carteira de imóveis / 08 imóveis" com barra segmentada (Publicados / Em análise / Rascunhos) → atalho "Cadastrar novo imóvel" → "Meus imóveis" + "Ver todos" → chips de filtro → cards de imóvel (foto, título, chip de status, preço/mês, bolha de mensagens, chevron, "Editar" e "Ver detalhes") → "Deslize para ver outros imóveis" → aviso "Precisa da sua atenção" → navegação inferior (Início, Imóveis, Atividades, Perfil).

| Ponto | Conflito | Etiqueta |
|---|---|---|
| "Em análise" (barra, chip, aviso) | Não existe na API (F-01) | D-01 |
| Bolha vermelha "3" | Sem fonte de dados (F-22) | D-06 |
| Chips inativos e título do card em cinza muito claro | Contraste insuficiente (o produto exige contraste adequado e não depender só de cor) | D-07 |
| Lista dentro de área de rolagem própria ("Deslize para ver outros") | Rolagem aninhada ruim no Android; documento pede lista paginada na seção Imóveis | D-08 |
| Dois botões por card ("Editar", "Ver detalhes") | O produto pede card inteiro clicável e "sem múltiplos botões" **na listagem completa**; a Home pode ter | D-08 |
| "Olá, proprietário!" fixo | Deve usar `nome` real | T-4.1.x |
| Data fixa "30 de novembro" | Deve ser data atual (pt-BR) | T-4.1.x |
| "Precisa da sua atenção — revisão" | Conceito inexistente na API | D-01 |

---

# PARTE B — DECISÕES PENDENTES (bloqueiam tarefas indicadas)

> Nenhuma IA resolve estas decisões sozinha. Resposta registrada aqui antes de executar a tarefa dependente.

| ID | Pergunta | Opções | Recomendação (PROPOSTA) | Bloqueia |
|---|---|---|---|---|
| **D-00** | Onde salvar este arquivo sem sobrescrever o `DJANGO_TASKS.md` do backend? | `MOBILE_TASKS.md` · arquivar o antigo | `mds/MOBILE_TASKS.md` | — |
| **D-01** | Como representar "Em análise" do mockup, sendo que a API não tem moderação? | (a) remover o segmento; (b) renomear para "Pausados"; (c) pedir moderação ao backend (fora do escopo) | **(b)** barra: Publicados · Pausados/Expirados · Rascunhos. "Precisa da sua atenção" = anúncios `PAUSADO`/`EXPIRADO` e rascunhos incompletos | T-4.1.x, T-4.2.x |
| **D-02** | Unidade da lista "Meus imóveis": Imóvel ou Anúncio? | (a) Anúncio (`/listings/mine/`); (b) Imóvel (exige BR-01) | **(a) no MVP**; migrar para (b) se BR-01 for autorizado. Texto: "Meus anúncios/imóveis" conforme dados | T-4.x |
| **D-03** | Fonte dos totais da Home | (a) `/users/me/stats/`; (b) contagem local de `/listings/mine/?page_size=50` | **(b)** (stats conta removidos e rascunhos de forma enganosa — F-05); limitar a 50 e avisar se houver `next` | T-4.1.x |
| **D-04** | Quem pode usar o app? | (a) qualquer conta; (b) só `role=PROPRIETARIO` | **(a)** (a API não distingue e não há como promover); revisar depois | T-2.x |
| **D-05** | Regra de fotos por cômodo e como associar a foto ao cômodo | (a) replicar slots do web, rótulo em `nome`; (b) mínimo simples (capa + 3 fotos) | **(a)**, capa obrigatória; mínimo para publicar = Capa + Fachada + 1 por cômodo declarado. Vídeo opcional | T-5.3.x |
| **D-06** | O que mostrar no lugar do contador de mensagens? | (a) nada; (b) `views_count`; (c) `favorites_count` | **(a)** no MVP; (b) só se o designer aprovar | T-4.x |
| **D-07** | Ajuste de contraste do mockup | aprovar tokens mais escuros p/ chips inativos/títulos | Usar `textSecondary` AA mínimo 4.5:1; designer valida | T-1.3.x |
| **D-08** | Home: lista com rolagem própria ou lista na página? Botões "Editar/Ver detalhes" | (a) rolagem única da tela, 3–5 cards + "Ver todos"; (b) fiel ao mockup | **(a)**; botões na Home mantidos (um deles "Editar") | T-4.1.x |
| **D-09** | Push: provedor | FCM nativo (`getDevicePushTokenAsync`) vs token Expo (a API espera FCM) | FCM nativo; **exige credenciais Firebase** (hoje inexistentes). Push fica **após** Atividades in-app | T-6.2.x |
| **D-10** | Criar conta no app | dentro/fora do MVP | **FORA**: requer CPF, endereço e a conta nasce `INQUILINO`. Link "Criar conta pelo site" | T-2.x |
| **D-11** | Privacidade do endereço público (número da casa) | manter/ocultar | Fora do app; registrar para o backend | — |
| **D-12** | Pasta do app e nome do pacote | `mobile/` na raiz; applicationId | `mobile/`; id `br.com.aluguel360.proprietario` (PENDENTE confirmar) | T-1.1.x |
| **D-13** | Aprovar stack do Art. IV da Constituição | sim/ajustes | — | **toda a Fase 1** |
| **D-14** | Dispositivo/emulador de teste e URL da API de desenvolvimento | host (ex.: `10.0.2.2:8000`, IP da LAN) | Docker local do backend | T-0.2.1 |
| **D-15** | Usar conta de demonstração para testes? | O repo cita proprietário demo (`proprietario.demo@aluguel360.test`); senha não está documentada | Criar usuário de teste dedicado; **nunca** usar conta real | T-0.2.1 |

---

# PARTE C — PEDIDOS DE ALTERAÇÃO DE BACKEND (não autorizados — somente registro)

| ID | Pedido | Evidência | Impacto sem a mudança | Alternativa no app | Prioridade |
|---|---|---|---|---|---|
| **BR-01** | Incluir `property` (id) no serializer de leitura do anúncio e `listings`/resumo no Property | F-02 | Sem ligação Imóvel↔Anúncio | Lista por anúncio (D-02) | Alta |
| **BR-02** | Permitir `retrieve` do dono para qualquer status e **não contar view do dono** | F-04 | Detalhe de rascunho/pausado pode 404; views inflam | Montar detalhe com dados de `mine/` | Alta |
| **BR-03** | Stats: ignorar imóveis removidos; contagem por status de anúncio | F-05 | Totais enganosos | Contagem local (D-03) | Média |
| **BR-04** | Validar completude em `publish` (título, preço > 0, fotos mínimas) | F-06 | Anúncio vazio publicável | Validação local | Média |
| **BR-05** | **Segurança:** validar posse de `property`/`listing` no upload e PATCH de mídia | F-10 | IDOR | App só envia IDs próprios | **Crítica** |
| **BR-06** | OTP: não consumir tentativa duas vezes no fluxo verificar→redefinir | F-18 | Usuário bloqueia fácil | Orientação na tela | Baixa |
| **BR-07** | Ordenação estável quando `published_at` é nulo | F-20 | Itens omitidos/duplicados | Tamanho de página 50 | Condicional a T-0.2.1 |
| **BR-08** | Endpoint de contagem de notificações não lidas | sem rota | Badge do sino | Calcular com 1ª página | Baixa |
| **BR-09** | Habilitar Celery/expiração e criar notificações de eventos | F-14, F-15 | Atividades vazias | Estado vazio claro | Média |
| **BR-10** | Devolver `id` do `DeviceToken` no registro | `RegisterDeviceView` | Não dá para remover aparelho no logout | Não remover no MVP | Baixa |
| **BR-11** | Rota para marcar anúncio como `ALUGADO` | F-07 | Fluxo "alugado" inexistente | Somente exibir | Baixa |

---

# PARTE D — RISCOS

| ID | Risco | Mitigação |
|---|---|---|
| R-01 | Contrato real divergir da leitura estática | T-0.2.1 executa a API e registra respostas reais |
| R-02 | Upload de vídeo grande em rede móvel | Fila sequencial, retentativa, aviso de tamanho, vídeo opcional |
| R-03 | 30 uploads/hora e 50 fotos/usuário travarem o cadastro | Pré-checar quota/contagem; mensagem clara; nunca descartar o rascunho |
| R-04 | Anúncios nunca expiram (Celery desligado) | App não promete expiração automática; exibe `expires_at` só se vier |
| R-05 | Rate limit por IP (CGNAT) bloquear login legítimo | Mensagem 429 específica; sem contagem local que penalize |
| R-06 | Aprovação de stack atrasar tudo | D-13 é a primeira tarefa da Fase 0 |
| R-07 | Mockup induzir dados inexistentes | D-01, D-06, Constituição Art. V.2 |
| R-08 | Ambiente do backend (Python 3.12 vs 3.13, GDAL no Windows) dificultar teste local | Usar Docker Compose (README do backend) |
| R-09 | Expo managed limitar push FCM nativo | D-09; push depois do MVP in-app |
| R-10 | Rascunho de fotos locais perdido se o app for encerrado | Persistir URIs e estado do envio; orientar usuário |

---

# PARTE E — PLANO DE EXECUÇÃO

## Estrutura de pastas proposta (PROPOSTA — aprovada em D-12/D-13)

```
mobile/
├── app/                       # expo-router
│   ├── _layout.tsx
│   ├── index.tsx              # splash/decisão
│   ├── (auth)/ login · recuperar · codigo · nova-senha · sessao-expirada
│   ├── (tabs)/ index(Início) · imoveis · atividades · perfil
│   ├── anuncio/[id].tsx · anuncio/[id]/editar.tsx
│   └── cadastro/ index · [etapa].tsx · revisao · resultado
├── src/
│   ├── api/        client.ts · errors.ts · auth.ts · listings.ts · properties.ts · media.ts · notifications.ts · users.ts · dto/
│   ├── auth/       SessionProvider · tokenStore
│   ├── features/   home · carteira · detalhe · cadastro · midia · atividades · perfil
│   ├── components/ Button · Card · StatusChip · EmptyState · ErrorState · OfflineBanner · Stepper · Field …
│   ├── domain/     listingStatus.ts · propertyRules.ts · photoSlots.ts · formatters.ts · validators.ts
│   ├── theme/      tokens.ts · typography.ts
│   └── config/     env.ts
├── __tests__/ · .env.example · README.md
```

---

## FASE 0 — Descoberta, Contrato e Decisões
**Objetivo:** confirmar o contrato contra a API em execução, fechar decisões bloqueantes e aprovar a stack.
**Estimativa:** M · **Riscos:** R-01, R-06 · **Arquivos:** `mds/evidencias/fase-0.md`, `mds/decisoes.md`

### T-0.1.1 — Registrar decisões D-00…D-15 [PENDENTE]
- **Ações:** apresentar a Parte B ao responsável, registrar respostas em `mds/decisoes.md` (data, decisor, resposta).
- **Critério:** D-00, D-12, D-13 respondidas; as demais registradas como respondidas ou como "adiadas com consequência".

### T-0.1.2 — Aprovar stack (Art. IV) [PENDENTE]
- **Dependência:** T-0.1.1 · **Critério:** aprovação registrada; Art. IV marcado como imutável.

### T-0.2.1 — Executar a API local e validar o contrato [PENDENTE]
- **Dependência:** D-14, D-15
- **Ações:** subir `docker compose up -d --build` no backend, `migrate`, abrir `/api/docs/`; com usuário de teste, chamar **cada endpoint da matriz A.2** e salvar request/response reais (sem tokens) em `mds/evidencias/contrato-api.md`.
- **Verificar obrigatoriamente:** F-04 (detalhe de rascunho/pausado), F-20 (paginação com rascunhos), formato de erro de cada tela, resposta real de `/auth/token/refresh/`, `/users/me/stats/`, `/listings/mine/?page_size=50`, upload de JPEG/MP4, `set_highlight`, `quota`.
- **Critério:** tabela A.2 atualizada, cada linha com "Verificado em <data>"; F-04 e F-20 resolvidos como CONFIRMADO/NÃO OCORRE; BRs condicionais confirmados ou descartados.

### T-0.2.2 — Revisar mapeamento web→API [PENDENTE]
- **Dependência:** T-0.2.1 · **Ações:** comparar `src/lib/adapters.js` (`toPropertyPayload`, `toListingPayload`) com a API real.
- **Critério:** seção A.5 confirmada ou corrigida.

### T-0.3.1 — Consolidar pedidos de backend [PENDENTE]
- **Dependência:** T-0.2.1 · **Critério:** Parte C atualizada e entregue ao responsável para autorização/recusa; resposta registrada.

### T-0.3.2 — Validar mockup com o designer [PENDENTE]
- **Dependência:** D-01, D-06, D-07, D-08 · **Critério:** mockup revisado (ou decisão de manter divergência) registrado.

### CHECKPOINT — FASE 0
| # | Verificação | Esperado |
|---|---|---|
| 1 | `mds/decisoes.md` | D-00, D-12, D-13, D-14 respondidas |
| 2 | `mds/evidencias/contrato-api.md` | todas as linhas de A.2 verificadas |
| 3 | F-04 e F-20 | resolvidos |
| 4 | Parte C | autorização/recusa de cada BR |
| 5 | Stack | aprovada |
> **Aguardar autorização explícita antes da Fase 1.**

---

## FASE 1 — Fundação do App
**Objetivo:** projeto base executável, tema, navegação, cliente HTTP e tratamento de erros. **Estimativa:** G · **Dependência:** Fase 0 aprovada.

### 1.1 Projeto
#### T-1.1.1 — Criar projeto Expo + TypeScript [PENDENTE]
- **Arquivos:** `mobile/` · **Ações:** criar app, `tsconfig` strict, ESLint, Prettier, scripts `typecheck`, `lint`, `test`, `start`.
- **Critério:** `npm run typecheck && npm run lint` limpos; app abre numa tela vazia no emulador.
#### T-1.1.2 — Configuração por ambiente [PENDENTE]
- **Arquivos:** `src/config/env.ts`, `.env.example`, `.gitignore` · **Ações:** `EXPO_PUBLIC_API_URL` (padrão `http://10.0.2.2:8000/api/v1` só em dev), sem segredos; HTTP em claro **somente** em dev.
- **Critério:** `.env` ignorado pelo git; build de produção recusa URL `http://`.

### 1.2 Cliente HTTP (Art. V.3 e V.4)
#### T-1.2.1 — `client.ts` com envelope e erros [PENDENTE]
- **Arquivos:** `src/api/client.ts`, `errors.ts` · **Ações:** `fetch` encapsulado, base URL, timeout, `AbortController`, desembrulho recursivo (≤4 níveis), normalização dos 3 formatos de erro em `ApiError{status,message,fieldErrors}`, mensagens em português, suporte a `FormData` sem `Content-Type`, **sem logar corpo/headers**.
- **Critério (testes):** respostas simuladas — sucesso simples, lista duplamente envolvida, erro `{success:false,error,details}`, `{error}`, `{detail}`, 429, falha de rede, timeout — produzem o resultado esperado.
#### T-1.2.2 — Sessão, tokens e refresh single-flight [PENDENTE]
- **Arquivos:** `src/auth/tokenStore.ts`, `SessionProvider.tsx` · **Ações:** `expo-secure-store`; renovação com **gravação do novo `refresh`**; fila de requisições durante renovação; falha → limpar tudo e emitir evento "sessão expirada".
- **Critério (testes):** 3 requisições 401 simultâneas geram **1** refresh; refresh falho não entra em loop; dois refresh sequenciais funcionam (usa o refresh novo).
#### T-1.2.3 — Detecção de conexão e estados globais [PENDENTE]
- **Arquivos:** `OfflineBanner`, hook `useOnline` · **Critério:** banner aparece ao perder rede; escrita desabilitada com explicação.

### 1.3 Tema e componentes
#### T-1.3.1 — Tokens, tipografia Inter e escala [PENDENTE]
- **Dependência:** D-07 · **Arquivos:** `src/theme/*` · **Ações:** tokens do Art. VI.1; definir `warning`/`danger` e fundos; escala tipográfica; fonte via `expo-font`.
- **Critério:** nenhuma cor/fonte fora de `tokens.ts` (lint rule ou teste de varredura); pares texto/fundo ≥ 4.5:1 verificados em teste.
#### T-1.3.2 — Componentes base [PENDENTE]
- **Arquivos:** `Button, Card, Field, StatusChip, EmptyState, ErrorState, Skeleton, Stepper, ConfirmDialog, Toast` · **Critério:** teste de renderização; alvo de toque ≥ 48dp; `accessibilityLabel` em ícones; `StatusChip` sempre mostra texto.
#### T-1.3.3 — Módulo de situação do anúncio [PENDENTE]
- **Arquivos:** `src/domain/listingStatus.ts` · **Ações:** única fonte para rótulo, cor, ações permitidas (tabela A.4).
- **Critério (testes):** cada um dos 5 status retorna rótulo e ações esperados; status desconhecido cai em "Situação indisponível" sem quebrar.

### 1.4 Navegação
#### T-1.4.1 — Estrutura de rotas e abas [PENDENTE]
- **Ações:** splash/decisão (Home ou Login), grupo `(auth)`, 4 abas (Início, Imóveis, Atividades, Perfil), pilhas de detalhe. **Decisão registrada:** cadastro e edição em tela cheia **sem** barra inferior (foco no fluxo e evita ação escondida atrás do teclado) — PROPOSTA a aprovar.
- **Critério:** navegação por todas as rotas com telas "em construção" tipadas; botão voltar do Android coerente.

### CHECKPOINT — FASE 1
| # | Verificação | Esperado |
|---|---|---|
| 1 | `typecheck`/`lint`/`test` | zero erros |
| 2 | Testes do cliente HTTP | todos os cenários T-1.2.1/T-1.2.2 |
| 3 | Varredura de cores/fontes | nenhuma fora dos tokens |
| 4 | App no emulador pequeno e grande | abre, navega, fonte do sistema 130% sem quebrar |
| 5 | Segredos | nenhum no repositório |
> **Aguardar autorização.**

---

## FASE 2 — Autenticação
**Objetivo:** entrar, sair, recuperar acesso e tratar expiração. **Estimativa:** M · **Dependência:** Fase 1.

### T-2.1.1 — Tela Splash/decisão [PENDENTE]
- **Ações:** lê token, valida com `GET /users/me/`; se 401 sem refresh válido → Login; falha de rede → tela "Não foi possível conectar" com **tentar novamente** (sem loop e sem spinner infinito; timeout visível).
- **Critério (testes):** com sessão válida → Início; sem sessão → Login; API fora → erro com botão.
### T-2.1.2 — Tela Entrar [PENDENTE]
- **Campos:** e-mail, senha (mostrar/ocultar). **Ações:** validar formato; `POST /auth/login/`; desabilitar botão durante envio; mapear: credenciais incorretas (400 `Email ou senha incorretos.`), conta desativada, 429 ("Muitas tentativas. Aguarde um instante"), rede. Guardar tokens; **não** guardar senha; carregar perfil.
- **Critério:** duplo toque envia 1 requisição; mensagens corretas por caso; teclado não cobre botão.
### T-2.1.3 — Recuperação de acesso (3 telas) [PENDENTE]
- **Fluxo:** e-mail → código de 6 dígitos → nova senha (≥8, confirmação). **Regras:** mensagem neutra no passo 1 (a API não revela se o e-mail existe); explicar que o código expira (padrão 10 min) e tem **3 tentativas**; limitar reenvio (3/h por IP); 429 amigável; após sucesso → Login com aviso "Senha alterada".
- **Critério:** fluxo completo contra API local (e-mail no console do Docker em dev); tentativa 3 errada leva a "peça um novo código".
### T-2.2.1 — Sessão expirada e logout [PENDENTE]
- **Ações:** tela "Sua sessão expirou" com ação "Entrar de novo"; "Sair" chama `/auth/logout/` e **sempre** limpa tokens, cache de consultas e rascunhos locais.
- **Critério:** logout offline ainda limpa sessão local; voltar do Android não retorna a tela autenticada.
### T-2.3.1 — Criar conta [FORA DO MVP]
- **Etiqueta:** D-10. Apenas link "Criar conta pelo site".

### CHECKPOINT — FASE 2
Login/erro/429/offline testados no emulador; logout; refresh rotativo comprovado (aguardar >15 min **ou** reduzir o lifetime **apenas em ambiente local de teste**, sem alterar o repositório); recuperação ponta a ponta; testes automatizados verdes. **Aguardar autorização.**

---

## FASE 3 — Camada de dados e domínio
**Objetivo:** DTOs, serviços e hooks de consulta com cache e paginação. **Estimativa:** M · **Dependência:** Fase 2.

### T-3.1.1 — DTOs e mapeadores [PENDENTE]
- **Arquivos:** `src/api/dto/*`, `src/domain/*` · **Ações:** tipos para User, Address, Property, Room, Listing(Detail), Media, Notification, Quota, Stats conforme **A.2 verificada**; mapeadores DTO→modelo de tela (preço BRL, tipo→rótulo, `foto_destaque`/`medias`→capa, endereço resumido "bairro, cidade – UF"). Campos nulos tratados.
- **Critério (testes):** fixtures reais (de `contrato-api.md`) mapeadas; anúncio sem foto, sem condomínio, sem `published_at` não quebra.
### T-3.1.2 — Serviços de API [PENDENTE]
- **Arquivos:** `src/api/{users,listings,properties,media,notifications}.ts` · **Critério:** um método por endpoint da matriz; nenhuma tela chama `fetch` diretamente.
### T-3.2.1 — Hooks TanStack Query e invalidação [PENDENTE]
- **Ações:** chaves de consulta; `useInfiniteQuery` para `mine` e notificações seguindo `next`; invalidação após mutações (lista, detalhe, stats); `staleTime` curto; sem otimismo para publicar/pausar.
- **Critério (testes):** publicar invalida lista e detalhe; segunda página usa o `next` retornado.
### T-3.3.1 — Formatadores e validadores [PENDENTE]
- **Arquivos:** `src/domain/formatters.ts`, `validators.ts` · **Conteúdo:** BRL (`R$ 1.500`), máscara/validação de CEP e telefone brasileiros, e-mail, UF, números decimais (vírgula), `preço/mês`, data pt-BR.
- **Critério:** testes de valores limite (vazio, `0`, `1.234,56`, CEP incompleto).

### CHECKPOINT — FASE 3
Todos os testes unitários verdes; cobertura dos mapeadores com fixtures reais; revisão de que nenhum campo foi inventado (diff contra A.2). **Aguardar autorização.**

---

## FASE 4 — Fluxos principais (leitura)
**Objetivo:** Home, carteira, busca/filtros, detalhe e perfil básico. **Estimativa:** G · **Dependência:** Fase 3, D-01, D-02, D-03, D-06, D-08.

### T-4.1.1 — Home / Início [PENDENTE]
- **Layout (mockup + decisões):** cabeçalho (marca + sino); data atual pt-BR; "Olá, {primeiro nome}!"; subtítulo; cartão "Minha carteira" com total real e barra segmentada **apenas com situações reais** (D-01); atalho "Cadastrar novo imóvel" (guia + chevron); seção "Meus imóveis" com 3–5 cards + "Ver todos"; aviso "Precisa da sua atenção" **somente** se houver item (D-01); tabs.
- **Regras:** total e distribuição calculados conforme D-03; não repetir o total; sem gráficos extras; sem bolha de mensagens (D-06); **uma única rolagem** (D-08).
- **Estados:** carregando (skeleton), vazio ("Você ainda não cadastrou imóveis" + botão Cadastrar), erro com "Tentar novamente", offline com dado em cache, sucesso.
- **Critério:** nenhum número hardcoded; com 0, 1 e N anúncios a tela se comporta; pull-to-refresh atualiza; teste de snapshot com dados reais fixture.
### T-4.1.2 — Card de imóvel/anúncio [PENDENTE]
- **Conteúdo:** miniatura (placeholder se não houver), título (fallback "Sem título" para rascunho), localização resumida, preço/mês quando `aluguel > 0`, `StatusChip` (texto+cor), chevron. Card inteiro abre o detalhe. Na Home: ações "Editar" e "Ver detalhes" (D-08); na lista completa: **somente** o card clicável.
- **Critério:** acessibilidade — leitor de tela anuncia "título, situação, preço"; título com contraste ≥ 4.5:1.
### T-4.2.1 — Lista completa "Meus imóveis" [PENDENTE]
- **Conteúdo:** título, descrição curta, ação "Cadastrar novo imóvel", busca, filtros por situação, lista paginada, vazio.
- **Busca:** **local** sobre título e endereço dos itens carregados (a API de `mine` não tem `q`); debounce; botão limpar; avisar "Mostrando resultados dos imóveis carregados" quando houver `next`. Filtros: Todos · Publicados · Pausados · Rascunhos · Expirados · Alugados — **somente** os que existem (filtro local, F-03). "Com pendências" **não** é oferecido (sem regra confirmada, D-01).
- **Paginação:** `useInfiniteQuery` com `page_size=20`, carrega ao chegar ao fim, trata falha da próxima página com "Tentar carregar mais"; preserva posição ao voltar do detalhe.
- **Critério:** busca sem resultado mostra estado próprio com "Limpar busca"; filtro + busca combinam de forma previsível; ordenação padrão = a do servidor (documentada); sem ordenação inventada.
### T-4.3.1 — Detalhe do imóvel/anúncio [PENDENTE]
- **Dependência:** T-0.2.1 (F-04) · **Seções separadas:** **Informações do imóvel** (tipo, área, cômodos, características, endereço, referência), **Informações do anúncio** (situação, título, descrição, aluguel, condomínio/IPTU e se incluídos, outras taxas, garantia, negociável, `published_at`, `expires_at` quando houver), **Mídias** (galeria; capa), **Ações** (conforme tabela A.4).
- **Regras:** só exibe visualizações/qualidade se o dado vier (não destacar); sem justificativa de reprovação (não existe); se o detalhe de rascunho/pausado não puder ser lido na API, usar os dados já carregados de `mine/` (alternativa BR-02).
- **Estados:** carregando, erro, "Este anúncio não está mais disponível" (404), offline.
- **Critério:** abrir um item de cada situação (rascunho, publicado, pausado, expirado, alugado) sem erro.
### T-4.4.1 — Perfil básico [PENDENTE]
- **Conteúdo:** nome, e-mail (somente leitura), telefone, data de nascimento; "Editar perfil" (`PATCH` nome/telefone/nascimento com validação e mensagens de campo); "Meus endereços" (lista); "Sair". Sem avatar (NÃO SUPORTADO) — mostrar iniciais.
- **Critério:** edição reflete no servidor; e-mail não editável; erros de campo exibidos no campo.

### CHECKPOINT — FASE 4
Navegação completa em emulador pequeno e grande; os 5 estados de cada tela; contraste e leitor de tela nas telas; nenhuma tela com dado hardcoded; busca/filtros; paginação com >20 itens (seed). **Aguardar autorização.**

---

## FASE 5 — Cadastro e gerenciamento
**Objetivo:** cadastrar e editar imóvel/anúncio com mídia e ações de situação. **Estimativa:** G · **Dependência:** Fase 4, D-05, BR-05 (recomendado), BR-04 (recomendado).

### Fluxo técnico do cadastro (CONFIRMADO)
1. `POST /properties/` com `tipo, area_m2, endereço, features, rooms` → `Property` (RASCUNHO)
2. `POST /listings/` com `property` + dados comerciais → `Listing` (RASCUNHO)
3. `POST /media/` por arquivo (com `property` e `listing`), `nome` = rótulo do slot
4. `POST /media/{id}/set_highlight/` na foto de capa
5. **Somente com confirmação:** `POST /listings/{id}/publish/`

O rascunho no servidor nasce no **fim da etapa 1** (ver T-5.1.2), para o usuário nunca perder o progresso.

### 5.1 Estrutura do assistente
#### T-5.1.1 — Esqueleto do assistente (7 etapas) [PENDENTE]
- **Etapas (PROPOSTA):** 1 Dados básicos (tipo, área) · 2 Características e cômodos · 3 Localização · 4 Fotos e vídeo · 5 Valores e condições · 6 Título e descrição · 7 Revisão e envio.
- **Regras:** "Etapa X de 7"; introdução ao entrar ("O que você vai precisar") explicando **fotos exigidas** antes da etapa de fotos; voltar nunca apaga dados; botão principal sempre visível acima do teclado; sair com confirmação ("Salvar rascunho e sair").
- **Critério:** navegar frente/trás por todas as etapas preserva os valores (teste).
#### T-5.1.2 — Rascunho no servidor e retomada [PENDENTE]
- **Ações:** ao concluir a etapa 1 (ou ao "Salvar rascunho e sair"), `POST /properties/` + `POST /listings/`; guardar ids no estado do assistente; edições seguintes usam `PATCH`. "Continuar cadastro" na lista abre o rascunho e **calcula a etapa pendente** a partir dos dados (a API não guarda "etapa atual").
- **Critério:** fechar o app no meio e retomar leva à primeira etapa incompleta; nenhuma duplicação de Property/Listing ao reenviar (idempotência por id local).
#### T-5.1.3 — Prevenção de envio duplicado e erros por campo [PENDENTE]
- **Critério:** toque duplo não cria dois registros; erro de campo vindo da API aparece no campo e leva à etapa correta.

### 5.2 Etapas de dados
#### T-5.2.1 — Dados básicos e características/cômodos [PENDENTE]
- **Campos:** tipo (5 opções), área m² (número > 0); cômodos com contadores (quartos, suítes, banheiros, salas, garagem, varandas) e `features` (8 booleanos da seção A.5). `rooms` envia a lista completa (a API substitui tudo).
- **Critério:** payload contém **somente** campos documentados; validações em português.
#### T-5.2.2 — Localização [PENDENTE]
- **Campos:** CEP, logradouro, número, bairro, cidade, UF, complemento, referência. **ViaCEP no cliente** com preenchimento automático e fallback manual; falha do ViaCEP não bloqueia. Sem mapa/coordenadas (NÃO SUPORTADO).
- **Aviso de privacidade:** informar que o endereço completo aparece no anúncio publicado (F-19) — texto aprovado em D-11.
- **Critério:** CEP inválido → mensagem; CEP inexistente → preenchimento manual.
#### T-5.2.3 — Valores e condições [PENDENTE]
- **Campos:** aluguel (BRL > 0), negociável, condomínio (valor + incluído), IPTU (valor + incluído), outras taxas, garantia (4 opções). Máscara BRL; nunca enviar string formatada (enviar decimal).
- **Critério:** `1.234,56` → `1234.56`; campos opcionais vazios → `null`.
#### T-5.2.4 — Título e descrição [PENDENTE]
- **Campos:** título (≤300), descrição, informações extras. Orientar qualidade (mínimos usados no cálculo de qualidade: título ≥ 20 e descrição ≥ 100/200 caracteres) como **dica**, sem prometer nota.
- **Critério:** contadores de caracteres; descrição obrigatória para publicar.

### 5.3 Fotos e vídeo
#### T-5.3.1 — Slots dinâmicos de foto [PENDENTE]
- **Dependência:** D-05 · **Arquivos:** `src/domain/photoSlots.ts` · **Ações:** gerar slots conforme tipo e cômodos (A.5): Capa; Fachada (casa) / Fachada do Prédio + Entrada/Portaria (apartamento); 1 por unidade de cada cômodo declarado; "adicionar mais fotos" opcional. Mostrar "X de Y fotos obrigatórias".
- **Critério (testes):** casa com 2 quartos e 1 banheiro → [Capa, Fachada, Quarto 1, Quarto 2, Banheiro 1]; alterar cômodos recalcula slots **sem perder** fotos já associadas; o botão "Concluir" fica desabilitado enquanto faltar foto obrigatória.
#### T-5.3.2 — Seleção, validação e compressão [PENDENTE]
- **Ações:** `expo-image-picker` (galeria e câmera) com permissão sob demanda; validar tipo (JPEG/PNG/WebP/HEIC) e ≤ 10 MB; **reduzir** dimensão/qualidade antes do envio (HEIC pode ser convertido); vídeo MP4/MOV ≤ 100 MB (duração: apenas aviso local — NÃO SUPORTADO no servidor).
- **Critério:** arquivo inválido é recusado com mensagem; permissão negada leva a instrução para ativar nas configurações.
#### T-5.3.3 — Fila de upload com progresso [PENDENTE]
- **Ações:** pré-checar `/media/quota/` e contagem (50/5) → aviso antes de iniciar; envio sequencial; estado por arquivo (**na fila · enviando % · enviado · falhou**) com **repetir/cancelar**; perda de conexão deixa os restantes na fila; 413/415/507/429/400 mapeados em português ("Limite de 30 envios por hora atingido. Tente de novo mais tarde"); não bloquear a tela inteira; `nome` = rótulo do slot; capa via `set_highlight` **depois** do upload (precisa de `listing` associado).
- **Critério:** simular queda de rede no meio; ao voltar, retoma só o que falhou; fotos enviadas não são reenviadas.
#### T-5.3.4 — Gerenciar mídias do anúncio (editar) [PENDENTE]
- **Ações:** listar mídias do anúncio (do detalhe), trocar capa, **substituir** (enviar nova → remover antiga somente após sucesso), remover com confirmação, reordenar via `ordem` **apenas se** validado em T-0.2.1.
- **Critério:** substituição nunca deixa o anúncio sem a foto anterior se o envio falhar.

### 5.4 Revisão, publicação e ações
#### T-5.4.1 — Revisão com dados reais [PENDENTE]
- **Ações:** resumo por seção com "Editar" que volta à etapa; destaque dos campos faltantes; lista de obrigatórios para publicar: tipo, área > 0, endereço completo (CEP, logradouro, número, bairro, cidade, UF), aluguel > 0, título, descrição, fotos obrigatórias (D-05).
- **Critério:** com qualquer item faltando, "Publicar anúncio" fica desabilitado e mostra o que falta; "Salvar como rascunho" sempre disponível.
#### T-5.4.2 — Publicar [PENDENTE]
- **Ações:** diálogo de confirmação explicando o que acontece ("Seu anúncio ficará visível para interessados por 90 dias" — **só se** confirmado em T-0.2.1 que `expires_at` é devolvido); chamar `publish`; loading; sucesso → tela de resultado diferenciando **"Imóvel cadastrado"** e **"Anúncio publicado"**; falha → permanece como rascunho e informa.
- **Critério:** nenhum caminho chama `publish` sem confirmação.
#### T-5.4.3 — Pausar / Reativar / Renovar / Encerrar [PENDENTE]
- **Ações:** conforme tabela A.4; confirmação para pausar e encerrar, com explicação em linguagem simples ("Seu anúncio deixa de aparecer nas buscas, mas você pode reativar depois"); encerrar = `DELETE` ("Encerrar anúncio", não "excluir"); atualizar lista e detalhe após sucesso.
- **Critério:** botão inválido para o estado não aparece; erro de rede mantém o estado anterior na tela.
#### T-5.5.1 — Edição de imóvel e anúncio [PENDENTE]
- **Regras:** a API **não bloqueia edição por status** (CONFIRMADO) — o app permite editar em qualquer situação exceto `ALUGADO` (PROPOSTA); editar anúncio `PUBLICADO` avisa "As alterações aparecem para os interessados imediatamente". Blocos separados: imóvel / anúncio / mídias / localização. `PATCH` envia **somente campos alterados**; `rooms`, quando alterado, vai completo.
- **Critério:** editar preço de um publicado reflete no servidor e no detalhe; cancelar edição descarta com confirmação se houver mudanças.
#### T-5.5.2 — Remover imóvel [PENDENTE]
- **Ações:** "Remover imóvel" → `DELETE /properties/{id}/` com confirmação forte (anúncios ligados deixam de ser exibidos? **verificar** em T-0.2.1 — anúncio do imóvel removido pode continuar `PUBLICADO`).
- **Critério:** comportamento real documentado; se anúncios continuarem ativos, encerrar o anúncio **antes** (com confirmação conjunta).

### CHECKPOINT — FASE 5
Cadastrar um imóvel completo ponta a ponta (casa e apartamento) contra a API local; retomar rascunho após fechar o app; falha de rede durante upload; limite de quota; publicar, pausar, reativar, encerrar; editar; verificar no Swagger/Admin que os registros e mídias estão corretos e **só do usuário de teste**. **Aguardar autorização.**

---

## FASE 6 — Atividades e (futuramente) contatos
**Objetivo:** central de atividades sobre notificações persistidas. **Estimativa:** M · **Dependência:** Fase 4; D-06, D-09.

### T-6.1.1 — Aba Atividades [PENDENTE]
- **Conteúdo:** lista paginada por cursor (`/notifications/`), `titulo`, `mensagem`, data relativa, indicador não lida (texto "Nova" + cor), "Marcar todas como lidas" (`read-all`), toque marca como lida (`PATCH read`) e, se `data.listing_id` existir **e** o anúncio pertencer ao usuário, abre o detalhe; caso contrário só marca como lida.
- **Estados:** carregando, **vazio (esperado e prioritário — F-14)** com texto "Quando houver novidades sobre seus anúncios, elas aparecem aqui", erro, offline.
- **Critério:** com notificações do tipo `SISTEMA` criadas via task (ambiente local) a lista funciona; tipos sem destino não quebram a tela.
### T-6.1.2 — Sino do cabeçalho [PENDENTE]
- **Ações:** o sino abre a aba Atividades; badge de não lidas **calculada a partir da primeira página** (sem endpoint; BR-08) e escondida se não for confiável.
- **Critério:** badge some após `read-all`.
### T-6.2.1 — Push (FCM) [BLOQUEADA]
- **Bloqueio:** D-09 e credenciais Firebase inexistentes. **Não iniciar** sem Firebase real. Quando liberado: registrar aparelho em `/auth/devices/register/` após login (`platform=android`), tratar permissão de notificação (Android 13+), deep link para o anúncio.
### T-6.3.1 — Mensagens/interessados [FORA DO MVP]
- **Etiqueta:** NÃO SUPORTADO. Só reabrir quando o backend implementar `conversations` (ver `proximas_expansoes_backend_mensageria.md`). Nada de UI placeholder.

### CHECKPOINT — FASE 6
Atividades com dados reais e com lista vazia; leitura individual e em massa; nenhuma referência a mensagens. **Aguardar autorização.**

---

## FASE 7 — Perfil completo, Qualidade e Acessibilidade
**Estimativa:** G · **Dependência:** Fases 4–6.

### T-7.1.1 — Endereços do usuário [PENDENTE]
- CRUD em `/users/me/addresses/` (campos A.2), marcar principal, ViaCEP, confirmação ao remover.
### T-7.1.2 — Sessões e segurança [PENDENTE]
- Listar `/users/me/sessions/`, encerrar uma sessão, destaque da sessão atual **somente se** identificável (senão não destacar). Alterar senha logado: NÃO SUPORTADO — oferecer "Esqueci minha senha" como caminho.
### T-7.1.3 — Excluir conta [PENDENTE]
- `DELETE /users/me/` com confirmação em duas etapas (digitar "EXCLUIR"), explicando o que acontece; depois, logout local. **Critério:** conta de teste usada; nunca em conta real.
### T-7.2.1 — Ajuda e sobre [PENDENTE]
- Versão do app e contato de suporte — **só se** o contato for fornecido (PENDENTE); caso contrário, ocultar.
### T-7.3.1 — Testes de integração [PENDENTE]
- Com MSW/API local: login→refresh→logout; listagem paginada; detalhe; criar/editar; upload; publicar/pausar; notificações. **Critério:** suíte verde, sem dependência de dados reais.
### T-7.3.2 — Testes de interface [PENDENTE]
- Navegação principal; busca/filtros; formulários e validação; estados vazios; erro de rede; sessão expirada; tela pequena.
### T-7.4.1 — Acessibilidade e responsividade [PENDENTE]
- Fonte 100%–200%; leitor de tela (TalkBack) nas jornadas principais; contraste; áreas de toque; teclado; telas pequenas (≈360×640) e grandes; orientação (retrato obrigatório; paisagem não deve quebrar).
### T-7.4.2 — Segurança [PENDENTE]
- Auditoria: tokens fora de logs, nada sensível em `AsyncStorage`, HTTPS em produção, permissões mínimas, limpeza no logout; checar o repositório por segredos.
### T-7.4.3 — Desempenho [PENDENTE]
- Listas virtualizadas, imagens com miniaturas (`thumbnail_url`), sem re-render excessivo; cold start aceitável em aparelho de entrada.
### T-7.5.1 — Teste manual Android [PENDENTE]
- Aparelho/emulador pequeno e grande; conexão lenta; perda de conexão no upload; app em segundo plano e retorno; teclado/rolagem; permissões de câmera/galeria. Evidência em `mds/evidencias/fase-7.md`.

### CHECKPOINT — FASE 7
Critérios do Art. XII + jornada completa do documento de produto §20 realizada por uma pessoa **não técnica** (ou simulada por roteiro): entrar → entender carteira → localizar imóvel → compreender situação → corrigir pendência → cadastrar sem perder progresso → enviar mídia → acompanhar publicação. **Aguardar autorização.**

---

## FASE 8 — Preparação para build [PLANEJADA — NÃO AUTORIZADA]
> **Não executar.** Só mediante pedido explícito do usuário após a Fase 7 (Constituição Art. XIV).

Tarefas planejadas (sem execução): T-8.1.1 configuração Android (id, versão, ícone, splash, permissões); T-8.1.2 variáveis de ambiente de produção (URL HTTPS); T-8.1.3 assinatura (keystore fora do repositório); T-8.1.4 build de APK/AAB; T-8.1.5 instalação e validação em aparelho real; T-8.1.6 documentação de geração; T-8.1.7 política de privacidade e exclusão de conta se publicado em loja.

---

# PARTE F — CRITÉRIOS DE ACEITE POR TELA (resumo verificável)

| Tela | Aceite mínimo |
|---|---|
| Splash | Decide Home/Login em ≤ 1 requisição; erro com botão; sem loop |
| Login | Erros específicos; sem duplo envio; 429 amigável; nada persistido além de tokens |
| Recuperar (3) | Mensagem neutra; limites de código e reenvio explicados; sucesso volta ao login |
| Início | Números reais; sem "Em análise"/mensagens; vazio/erro/offline; um scroll |
| Meus imóveis | Busca local, filtros reais, cursor, preserva posição |
| Detalhe | Seções Imóvel/Anúncio/Ações separadas; ações por situação; 404 tratado |
| Cadastro (7 etapas) | Rascunho no servidor; retoma etapa pendente; slots dinâmicos; revisão com dados reais; publicar só com confirmação |
| Mídia | Progresso por arquivo; repetir/cancelar; limites e erros em português |
| Edição | Campos alterados apenas; aviso ao editar publicado |
| Atividades | Vazio prioritário; lida individual/todas; sem mensagens |
| Perfil | Edição de 3 campos; e-mail somente leitura; sair limpa tudo |

---

# PARTE G — MATRIZ DE DEPENDÊNCIAS

| Tarefa | Depende de | Fase | Paralelizável | Bloqueio externo |
|---|---|---|---|---|
| T-0.1.1 | — | 0 | — | Responsável |
| T-0.1.2 | T-0.1.1 | 0 | — | Aprovação |
| T-0.2.1 | D-14, D-15 | 0 | Com T-0.1.2 | Docker do backend |
| T-0.3.1 | T-0.2.1 | 0 | — | Autorização backend |
| T-1.1.1 | T-0.1.2, D-12 | 1 | — | — |
| T-1.2.1 | T-1.1.1 | 1 | Com T-1.3.1 | — |
| T-1.2.2 | T-1.2.1 | 1 | — | — |
| T-1.3.1 | T-1.1.1, D-07 | 1 | Com T-1.2.1 | Designer |
| T-1.4.1 | T-1.3.2 | 1 | — | — |
| T-2.1.x | Fase 1 | 2 | T-2.1.3 com T-2.1.2 | — |
| T-3.1.x | T-0.2.1, Fase 2 | 3 | — | — |
| T-4.1.1 | T-3.2.1, D-01, D-03 | 4 | Com T-4.2.1 | — |
| T-4.3.1 | T-0.2.1 (F-04) | 4 | — | BR-02 (condicional) |
| T-5.1.x | Fase 4, D-05 | 5 | — | — |
| T-5.3.x | T-5.1.2, D-05 | 5 | — | BR-05 (recomendado) |
| T-5.4.2 | T-5.4.1, T-5.3.3 | 5 | — | BR-04 (recomendado) |
| T-6.1.x | Fase 4 | 6 | — | — |
| T-6.2.1 | D-09 | 6 | — | **Credenciais Firebase** |
| T-7.x | Fases 4–6 | 7 | Parcial | — |
| Fase 8 | Fases 0–7 + pedido explícito | 8 | — | **Autorização do usuário** |

---

# PARTE H — REGISTRO DE EXECUÇÃO

*(Preencher à medida que as tarefas forem concluídas: data, tarefa, evidência, desvios, pendências abertas.)*

| Data | Tarefa | Resultado | Evidência | Pendências geradas |
|---|---|---|---|---|
| 04/12/2026 | Análise e planejamento (Fase 0 por leitura) | Concluído | Este documento | D-00…D-15, BR-01…BR-11 |
| 04/12/2026 | Código do MVP (Fases 1–7) em `mobile/` com **Ionic** (D-13 decidida pelo responsável); decisões D-01…D-12 aplicadas conforme recomendação | Typecheck limpo; 31 testes passando; telas verificadas em navegador contra API simulada | `mobile/README.md` | T-0.2.1 (contrato contra API rodando) não feito; D-07 aguarda designer; CORS de produção para `https://localhost` (novo pedido ao backend); push (D-09) e APK (Fase 8) não iniciados |

---

*DJANGO_TASKS (app mobile) v1.0.0 | Aluguel360 App do Proprietário | 04/12/2026*
