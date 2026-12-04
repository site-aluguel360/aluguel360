# Aluguel360 — App do Proprietário (Ionic)

Código-fonte do aplicativo Android do proprietário. **Este repositório ainda não gera APK** (Fase 8 não autorizada — Constituição, Art. XIV). Especificação em [`../aplicativo_projeto/`](../aplicativo_projeto/).

## Stack (aprovada: Ionic, pedido do professor)

| Item | Escolha | Por quê |
|---|---|---|
| UI / navegação | `@ionic/react` 9 + `@ionic/react-router` (react-router 6) | Exigência do curso; tema 100% via tokens |
| Nativo | Capacitor 9 (`@capacitor/core`, `@capacitor/android`) | Empacotamento Android futuro |
| Tokens JWT | `capacitor-secure-storage-plugin` | Android Keystore (Art. V.4) |
| Fonte | `@fontsource/outfit` (só subconjunto latino) | Mesma fonte do site |
| Testes / tipos | Vitest, TypeScript strict | — |

**Sem** biblioteca de estado de servidor, formulários, validação, câmera ou rede: o seletor de arquivos do WebView já abre câmera e galeria, compressão de foto é feita com `<canvas>`, conexão via `navigator.onLine`.

## Como rodar

1. Backend (Docker Desktop aberto):

```bash
cd backend/aluguel360_mobile_api
cp .env.example .env        # só se ainda não houver .env
docker compose up -d --build
docker compose exec django python manage.py migrate
# dados de teste, só com banco vazio (o container não enxerga a pasta SEEDS da raiz):
docker compose cp ../../SEEDS django:/app/SEEDS_TEMP
docker compose exec django python manage.py seed_imoveis
```

2. App:

```bash
cd mobile
npm install
npm start
npm run typecheck && npm test   # verificação
```

- No PC: `http://localhost:5173`. No celular (mesma rede): `http://IP_DO_PC:5173`.
- **Não é preciso `.env` nem mudar o backend.** O app chama `/api/v1` no servidor do Vite, que repassa ao Django em `localhost:8000` (`vite.config.ts`). Assim `ALLOWED_HOSTS` e CORS não dependem do IP de cada máquina. As URLs de mídia e de paginação são convertidas para relativas só nesse modo (`localizeUrls` em `src/api/client.ts`).
- No celular, se a página não abrir, libere a porta 5173 no firewall (algumas redes institucionais bloqueiam a comunicação entre aparelhos).
- Emulador/APK não usam o proxy: exigem `VITE_API_URL` no `.env` (ver `.env.example`) e o endereço correspondente em `ALLOWED_HOSTS` do backend. HTTP em claro só é liberado quando a URL é `http://`; o build de produção exige `https://`.

## APIs consumidas (somente as necessárias)

| Tela | Endpoint |
|---|---|
| Entrar / Sair / Sessão | `POST /auth/login/`, `POST /auth/token/refresh/`, `POST /auth/logout/` |
| Recuperar acesso | `POST /auth/forgot-password/`, `/auth/verify-otp/`, `/auth/reset-password/` |
| Splash, Perfil, Endereços | `GET/PATCH/DELETE /users/me/` (endereços já vêm aqui), `POST/PATCH/DELETE /users/me/addresses/` |
| Aparelhos conectados | `GET /users/me/sessions/`, `DELETE /users/me/sessions/{id}/` |
| Início, Imóveis, Detalhe | `GET /listings/mine/?page_size=50` (**uma** fonte compartilhada em memória) |
| Cadastro / Edição | `POST/PATCH /properties/`, `DELETE /properties/{id}/`, `POST/PATCH /listings/`, `POST /listings/{id}/publish/`, `/pause/`, `DELETE /listings/{id}/` |
| Fotos e vídeo | `GET /media/` (só na edição), `GET /media/quota/`, `POST /media/`, `POST /media/{id}/set_highlight/`, `DELETE /media/{id}/` |
| Atividades | `GET /notifications/`, `PATCH /notifications/{id}/read/`, `POST /notifications/read-all/` |
| CEP | ViaCEP no cliente (como no web); falha nunca bloqueia |

**Não usados de propósito:** `/users/me/stats/` (conta imóveis removidos — F-05; totais são calculados localmente, D-03), `GET /listings/{id}/` (não encontra rascunho/pausado e infla visualizações do dono — F-04; o detalhe usa os dados de `mine`), `/auth/register/` (D-10), `/auth/devices/*` (push bloqueado — D-09), busca pública, favoritos.

Todas as particularidades do contrato (envelope `{success,data}` duplo nas listas, 3 formatos de erro, refresh com rotação + blacklist) ficam **só** em `src/api/client.ts` e `src/api/errors.ts`.

## Estrutura

```
src/
  api/        client.ts (HTTP + refresh single-flight) · errors.ts · services.ts · types.ts (DTOs dos serializers)
  auth/       tokenStore.ts (secure storage) · SessionContext.tsx
  domain/     listingStatus · photoSlots · completeness · formatters · validators · labels · media
  state/      listingsStore (carteira) · wizardForm (payloads) · propertyLinks (vínculo anúncio→imóvel)
  components/ StatusChip · ListingCard · States (vazio/erro/carregando/offline) · Counter · SubHeader
  pages/      auth/ · tabs/ (Início, Imóveis, Atividades, Perfil) · ListingDetail · cadastro/ (7 etapas) · perfil/
  theme/      tokens.ts (única fonte de cor/fonte) · global.css
```

## Decisões aplicadas (recomendações dos documentos, adotadas por padrão)

| ID | Decisão |
|---|---|
| D-01 | Sem "Em análise". Barra da Início: publicados · pausados/expirados · rascunhos · alugados |
| D-02 | Unidade da lista = anúncio (`/listings/mine/`) |
| D-03 | Totais calculados sobre os anúncios carregados (página de 50; indica "+" se houver mais) |
| D-04 | Qualquer conta pode usar o app (a API não distingue papel) |
| D-05 | Slots do web: Capa + Fachada (casa/kitnet) ou Fachada do Prédio + Entrada/Portaria (apto) + 1 por cômodo; rótulo no campo `nome` |
| D-06 | Nenhum contador de mensagens |
| D-07 | Paleta, fonte e logo do site (web). Onde o site fica abaixo de AA, o app usa tom legível: vermelho de texto `#C53030` (o `#FF6B6B` do site tem 2,8:1) |
| D-08 | Início com rolagem única, 4 cards com "Editar" e "Ver detalhes"; lista completa só com card clicável |
| D-10 | Sem criação de conta; texto orienta criar pelo site |
| D-12 | Pasta `mobile/`, appId `br.com.aluguel360.proprietario` |
| D-13 | Stack Ionic (acima), substituindo a proposta React Native |

## Limitações conhecidas (dependem do backend — ver Parte C de `Mobile_tasks.md`)

- **BR-01:** a API não liga anúncio → imóvel. O app guarda esse vínculo só para imóveis cadastrados **neste aparelho**; nos demais, os dados do imóvel (tipo, cômodos, endereço) ficam somente leitura e "Remover imóvel" apenas encerra o anúncio.
- **BR-02:** detalhe de rascunho/pausado vem da lista `mine`.
- **BR-04:** `publish` não valida nada; o app bloqueia publicação incompleta e sempre pede confirmação.
- **BR-05 (segurança):** upload aceita `property/listing` sem checar dono; o app só envia ids próprios.
- **BR-08:** sem contagem de não lidas; o sino não mostra badge.
- **Atividades** quase sempre vazias (o backend quase não cria notificações — F-14).
- **CORS em produção:** o WebView do Capacitor usa origem `https://localhost`; `CORS_ALLOWED_ORIGINS` do backend precisa incluí-la (em dev o backend já aceita qualquer origem).
- Fotos ainda não enviadas se perdem se o app for fechado (o usuário é avisado na etapa).
- O contrato foi verificado **lendo o código do backend**; a validação com a API rodando (T-0.2.1) ainda não foi feita.

## `npm audit` (verificado em 04/12/2026)

- **`tar`** (via `@capacitor/cli`, só ferramenta de build): corrigido forçando `tar@^8.1.2` em `overrides` no `package.json`. O Capacitor só usa `tar.extract({ file, cwd })`, que continua igual na versão 8; extração testada.
- **`react-router` 6.x (1 alta + 2 moderadas, via `react-router-dom` e `@ionic/react-router`)**: **sem correção compatível**. Todas as versões 6.x estão no intervalo afetado e o `@ionic/react-router` 9 (o mais recente) só aceita `react-router <7`. **Não rode `npm audit fix --force`**: ele instala o react-router 8 e quebra o Ionic.
  - Exposição avaliada: as falhas são de *open redirect* em `<Link>`/`useNavigate`/`redirect()` com caminho controlado por terceiros, desserialização na hidratação de SSR e ReDoS em `matchPath`. O app não usa SSR nem `redirect()` de data router, e só navega para caminhos fixos ou ids de anúncios do próprio usuário. O único id vindo de fora (notificações) só é aceito se for UUID e pertencer à carteira carregada. No WebView do Android o usuário não digita URLs.
  - Ação: atualizar quando o `@ionic/react-router` aceitar uma versão corrigida (acompanhar com `npm outdated` / `npm audit`).

## Antes de gerar o APK (Fase 8 — não executada)

`npx cap add android`, declarar a permissão `CAMERA` no `AndroidManifest.xml` (para tirar foto pelo seletor), ícone/splash, URL HTTPS de produção, assinatura fora do repositório.
