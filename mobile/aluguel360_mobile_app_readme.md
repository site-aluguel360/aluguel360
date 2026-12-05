# Aluguel360 — Aplicativo do Proprietário

Aplicativo móvel oficial da plataforma **Aluguel360**, projetado exclusivamente para proprietários de imóveis gerenciarem seu portfólio (de **1 a N unidades**), acompanharem métricas de desempenho, responderem interessados em múltiplos canais e administrarem sua reputação.

---

## 1. Visão de Produto & Inspirações de UX

A arquitetura de navegação e experiência do usuário combina dois referenciais consolidados do mercado digital:

* **Google Ads (Inteligência Analítica e Controle Rápido):**
  * Painel de métricas com filtro de período (`7 dias`, `30 dias`, `Mês atual`), gráfico comparativo de visualizações vs. contatos e cards de KPIs (*Visualizações*, *Contatos*, *Taxa de Ocupação* e *Receita Estimada*).
  * **Seletor Global de Contexto** no topo da tela para alternar instantaneamente entre a visão consolidada (*Todos os imóveis*) e uma unidade específica.
  * Recomendações acionáveis de otimização (ex.: sugerir adição de *Vídeo Tour* em anúncios sem vídeo).
  * Controles rápidos de ativação e pausa de anúncios (`Publicar` / `Pausar`).

* **Mercado Livre (Gestão de Anúncios, Reputação e Atendimento):**
  * **Lei de Jakob (Familiaridade):** Navegação direta orientada à zona do polegar (*thumb-zone*).
  * **Ações em Lote:** Seleção múltipla na lista de imóveis para ativar ou pausar vários anúncios simultaneamente.
  * **Duplicação de Anúncio:** Atalho no cadastro para clonar dados de um imóvel já existente (ideal para proprietários com múltiplas unidades no mesmo prédio ou condomínio).
  * **Central Unificada de Interessados:** Consolidação de leads provenientes de **WhatsApp**, **Chat Interno** e **E-mail**, filtráveis por imóvel e status de leitura.
  * **Reputação Transparente:** Nota média, histograma de `0★` a `5★`, indicador de aprovação e feed de avaliações com resposta pública do proprietário.

---

## 2. Identidade Visual (Design System)

Os tokens visuais foram extraídos diretamente da plataforma web Aluguel360 para garantir consistência entre web e mobile:

| Token | Cor / Valor | Uso na Interface |
| :--- | :--- | :--- |
| **Primária Institucional** | `#1B4F55` (Hover: `#2B5B60`) | Cabeçalhos, botões primários, bordas de inputs (`1px`), cards de diagnóstico e fundo da Splash Screen. |
| **Secundária / Destaque** | `#4DB6AC` / `#4DC2B8` | Arcos orbitais da marca, palavra *"Aluguel"* na logo, barras de progresso, estrelas e badges de destaque. |
| **Apoio Suave** | `#C8EAEB` (Ciano Gelo) | Botões de navegação reversa (`<< Voltar`), chips selecionados e fundos suaves de ícones. |
| **Superfícies e Canvas** | `#FFFFFF` sobre `#F4F6F7` | Cards elevados em branco puro (`rounded-[16px]`) sobre fundo cinza-gelo. |
| **Semântica — WhatsApp** | `#25D366` | Reservado exclusivamente ao CTA de conversão via WhatsApp na prévia do inquilino. |
| **Semântica — Destrutiva** | `#F86C6B` (Coral) | Reservado exclusivamente para cancelamento, remoção de mídia e exclusão de imóvel. |
| **Tipografia** | `Poppins` / `Inter` | Títulos em `#3D3D3D` (*Bold/SemiBold*) e textos auxiliares em `#666666`. |

---

## 3. Viéses Cognitivos e Regras de UX Aplicadas

1. **Divulgação Progressiva (*Progressive Disclosure*):** O cadastro de novos anúncios é dividido em **6 etapas curtas** com inputs compactos (`36px` de altura) para reduzir a fadiga cognitiva em telas móveis.
2. **Arquitetura de Escolha (*Nudges* Visuais):**
   * O botão **Adicionar Vídeo Tour** possui destaque visual com selo *Recomendado*, enquanto o botão de fotos extras opcionais permanece discreto.
   * Os checkboxes **Incluso** (Condomínio e IPTU) iniciam marcados por padrão, mantendo os campos de valor bloqueados e liberando-os apenas quando desmarcados.
   * O checkbox **Negociável** fica alinhado na frente do campo de aluguel e inicia desmarcado por padrão.
   * A garantia locatícia inicia com **Sem garantia** selecionada como padrão.
3. **Prevenção de Erros Destrutivos:** Na tela de edição, o botão **Excluir imóvel** fica posicionado na base da tela (abaixo de *Salvar alterações*) e exige confirmação em modal dedicado.
4. **Transparência Radical:** Exibição clara de todas as despesas adicionais (Condomínio, IPTU, Garantia, Seguro Incêndio e outras taxas) e comunicação honesta durante o carregamento inicial do servidor.

---

## 4. Intro Animada & Cold Start (Servidor Render)

Como o backend de testes está hospedado no **Render** (sujeito a *cold start* após períodos de inatividade), o app conta com uma **Splash Screen** funcional:

* **Camada Visual (Google Flow `9:16`):** Animação minimalista sobre fundo `#1B4F55` onde uma partícula luminosa turquesa (`#4DB6AC`) traça uma órbita de $360^\circ$ e se encaixa nos três arcos concêntricos à esquerda da tipografia `Aluguel360`.
* **Overlay Nativo de Progresso:** Enquanto o app dispara o *health-check* inicial para acordar o servidor, exibe mensagens progressivas:
  1. `0% – 34%`: *"Iniciando conexão segura..."*
  2. `35% – 74%`: *"Acordando os servidores..."*
  3. `75% – 100%`: *"Preparando seus imóveis..."*

---

## 5. Arquitetura de Navegação

### Barra de Navegação Inferior (*Bottom Tab Bar* — 5 Itens)

| Posição | Aba | Função Principal |
| :---: | :--- | :--- |
| **1** | **Reputação** | Nota média do proprietário/imóvel, histograma `0★–5★`, respostas às avaliações e dados de repasse. |
| **2** | **Imóveis** *(ou **Meu Imóvel**)* | Lista adaptativa do portfólio, busca, ordenação, seleção em lote e acesso à edição completa. |
| **3 (Centro)** | **Início** *(Botão Central Elevado)* | Painel analítico estilo Google Ads com KPIs, gráfico e oportunidades de melhoria. |
| **4** | **Interessados** | Central unificada de mensagens (WhatsApp, Chat Interno e E-mail) com badge de não lidos. |
| **5** | **Anunciar** | Wizard de criação de anúncio em 6 etapas. |

### Adaptação Dinâmica: 1 Imóvel vs. N Imóveis

* **Proprietário com 1 imóvel:** O app oculta seletores de portfólio, filtros de status e ações em lote, renomeia a aba para **Meu Imóvel** e exibe um *Hero Card* direto na tela **Início** com atalho rápido para edição.
* **Proprietário com N imóveis:** Habilita o **Seletor Global de Contexto** no cabeçalho, barra de busca, ordenação (*Mais vistos*, *Maior valor*, *Mais contatos*), seleção em lote (*Ativar* / *Pausar*), filtros por unidade nas abas *Interessados* e *Reputação*, e duplicação de imóveis no wizard.

---

## 6. Fluxos Principais e Regras de Negócio

### A. Wizard de Cadastro (`+ Anunciar` — 6 Etapas)

1. **Tipo e Endereço:** Seleção de `tipo`, busca de `cep`, `estado`, `cidade`, `bairro`, `logradouro`, `numero`, `complemento`, `referencia` e opção de duplicar dados de um imóvel existente.
2. **Medidas e Cômodos:** Área total (`area_m2`) e contadores (`- / +`) para `quartos`, `suites`, `banheiros`, `salas`, `garagem`, `varandas` e `outros`.
3. **Comodidades e Regras:** Seleção múltipla de comodidades (`features`) e campo de observações (`extra_info`).
4. **Fotos Obrigatórias e Vídeo:**
   * **Regra Obrigatória da Plataforma:** O anúncio exige **1 Foto de Capa** + **no mínimo 1 foto individual para cada unidade de cômodo informada** na Etapa 2 (ex.: se o proprietário informou `2 quartos` e `1 banheiro`, o sistema gera os slots obrigatórios *Foto de Capa*, *Quarto 1*, *Quarto 2* e *Banheiro 1*). O avanço para a Etapa 5 permanece bloqueado até o preenchimento de todos os slots obrigatórios.
   * Upload destacado de **Vídeo Tour** (*Recomendado*) e opção discreta para fotos adicionais.
5. **Título e Descrição:** Preenchimento de `titulo` (com gerador automático de sugestão) e `descricao`.
6. **Valores e Garantia:** Valor do `aluguel` + checkbox `Negociável`, `condominio_valor` + checkbox `Incluso`, `iptu_valor` + checkbox `Incluso`, `outras_taxas`, seleção de `garantia` (`Sem garantia` por padrão) e opção de publicar imediatamente ou salvar como rascunho.

### B. Tela de Edição do Imóvel (5 Abas + Controles de Status)

* **Cabeçalho:** Atalho para **Prévia Inquilino** (simula a visão pública do anúncio com despesas transparentes e botão WhatsApp `#25D366`) e botão de ação rápida **Pausar anúncio / Reativar anúncio**.
* **Abas de Edição:**
  1. **Anúncio:** Título, descrição, aluguel, negociável, condomínio, IPTU, outras taxas e garantia.
  2. **Cômodos:** Tipo de imóvel, área total (`m²`) e ajuste de quantidade de cômodos.
  3. **Endereço:** CEP, UF, cidade, bairro, logradouro, número, complemento e referência.
  4. **Mídias:** Galeria completa de fotos e vídeo do anúncio, adição/remoção individual de mídias, definição de **Foto de Capa** (`set_highlight`) e gerenciamento do **Vídeo Tour**.
  5. **Comodidades:** Ativação/desativação de comodidades (`features`) e edição de informações relevantes (`extra_info`).
* **Base da Tela:** Botão **Excluir imóvel** abaixo dos botões de salvar alterações, acionando modal de confirmação antes da exclusão definitiva.

---

## 7. Integração com a API (`Aluguel360 Mobile API v1.0.0`)

O aplicativo consome a API REST documentada no arquivo `Aluguel360 Mobile API.yaml` sob o prefixo `/api/v1/`, utilizando autenticação **JWT Bearer** (`Authorization: Bearer <access_token>`) e paginação por cursor (`cursor`, `page_size`, `ordering`, `search`).

### Pipeline de Criação de Anúncio (3 Camadas)

```text
1. POST /api/v1/properties/        -> Cria a estrutura física (tipo, area_m2, endereço, rooms, features)
2. POST /api/v1/media/             -> Envia fotos (capa + cômodos) e vídeo vinculados ao property/listing
3. POST /api/v1/listings/          -> Cria o anúncio comercial (titulo, descricao, aluguel, taxas, garantia)
4. POST /api/v1/listings/{id}/publish/ -> Publica o anúncio no marketplace
```

### Mapa de Endpoints por Módulo

| Módulo | Endpoints Principais | Operação |
| :--- | :--- | :--- |
| **Autenticação** | `POST /auth/login/`, `/auth/register/`, `/auth/verify-otp/`, `/auth/token/refresh/` | Login JWT, cadastro em etapas, validação OTP (6 dígitos) e renovação de token. |
| **Dashboard (Início)** | `GET /users/me/stats/` | Retorna `imoveis_cadastrados`, `anuncios_ativos`, `imoveis_alugados`, `total_visualizacoes`, `total_favoritos` e `quality_score_medio`. |
| **Propriedades** | `GET/POST /properties/`, `GET/PATCH/DELETE /properties/{id}/` | CRUD da estrutura física, endereço, `features` e array `rooms`. |
| **Anúncios** | `GET /listings/mine/`, `POST /listings/`, `PATCH/DELETE /listings/{id}/`, `POST /listings/{id}/pause/`, `POST /listings/{id}/publish/` | Gestão comercial, valores, inclusão de taxas, pausa, ativação e exclusão. |
| **Mídias** | `GET/POST /media/`, `DELETE /media/{id}/`, `POST /media/{id}/set_highlight/` | Upload `multipart/form-data` (`FOTO` \| `VIDEO`), exclusão e definição de foto de capa. |
| **Notificações** | `GET /notifications/`, `PATCH /notifications/{id}/read/`, `POST /notifications/read-all/` | Alertas de novos favoritos, mensagens e status de anúncios. |

---

## 8. Artefatos do Projeto

* `aluguel360-app-mockup.jsx` — Protótipo interativo de alta fidelidade contendo todos os fluxos navegáveis, simulações de estado (*Fluxo + Anunciar 6 Etapas*, *Intro Render*, *1 Imóvel* e *N Imóveis*), tela de edição em 5 abas e prévia do inquilino.
* `Aluguel360 Mobile API.yaml` — Especificação OpenAPI 3.0.3 completa do backend.