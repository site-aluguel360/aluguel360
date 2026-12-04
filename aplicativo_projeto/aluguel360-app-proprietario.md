# Aluguel360 — Documento de Produto, UX e Arquitetura do Aplicativo do Proprietário

**Documento de entrada para Claude — planejamento e arquitetura**  
**Versão:** 1.0  
**Data:** 01/12/2026  
**Status:** Planejamento. Não iniciar implementação completa nem gerar APK nesta etapa.

---

## 1. Instrução principal para Claude

Você atuará como **arquiteto de software, analista de produto e especialista em UX mobile** do aplicativo Aluguel360, dedicado ao proprietário de imóveis.

Sua tarefa inicial NÃO é programar o aplicativo. Sua tarefa é:

1. Analisar este documento integralmente.
2. Inspecionar os arquivos, documentação, repositórios e estrutura de código que forem disponibilizados.
3. Identificar o que já existe no ecossistema Aluguel360, especialmente a API que será consumida pelo aplicativo.
4. Elaborar um **plano de execução completo, incremental e verificável**.
5. Descrever detalhadamente cada tela, fluxo, estado, componente, regra de negócio, integração e critério de aceite.
6. Apontar dúvidas, inconsistências, riscos e decisões que precisam ser confirmadas antes de implementar.
7. Separar claramente fatos confirmados, hipóteses, decisões propostas e informações ainda desconhecidas.

### Restrições desta etapa

- **Não gerar APK agora.**
- Não iniciar uma implementação extensa antes de entregar e validar o plano.
- Não criar um backend novo: a API do Aluguel360 já existe e deverá ser consumida.
- Não presumir endpoints, payloads, nomes de campos, autenticação ou regras que não tenham sido confirmados na documentação/código da API.
- Não inventar funcionalidades para preencher lacunas.
- Não modificar a API ou o sistema web existente sem autorização explícita.
- Não substituir tecnologias existentes por preferência pessoal. Primeiro inspecione o projeto e justifique qualquer recomendação.
- Não tratar dados demonstrativos dos mockups como dados reais.
- Não gerar APK, pacote de publicação ou release nesta fase.

**Entrega esperada de Claude nesta primeira etapa:** um plano técnico e funcional que possa ser revisado antes do início da implementação.

---

## 2. Visão geral do produto

### 2.1 O que é o Aluguel360

O Aluguel360 é uma plataforma relacionada à divulgação e gestão de anúncios de imóveis para locação. O ecossistema já possui uma aplicação web e uma API existente. O novo aplicativo será uma experiência mobile direcionada ao proprietário/anunciante.

O aplicativo não pretende reproduzir toda a plataforma web. Ele terá um propósito específico: permitir que o proprietário acompanhe e gerencie seus imóveis e anúncios com facilidade pelo celular.

### 2.2 Objetivo do aplicativo

Criar um aplicativo mobile simples, confiável e prático para o proprietário:

- visualizar sua carteira de imóveis;
- entender a situação de cada imóvel/anúncio;
- cadastrar novos imóveis;
- continuar cadastros incompletos;
- consultar e corrigir pendências;
- editar informações e mídias;
- acompanhar a situação de publicação;
- visualizar mensagens ou contatos de interessados, caso a API disponibilize esse recurso;
- receber notificações e acompanhar atividades relevantes;
- gerenciar seus dados de perfil e preferências.

### 2.3 Público-alvo

Proprietários de imóveis com diferentes níveis de familiaridade com tecnologia. Parte desse público pode ter pouca experiência com aplicativos de gestão.

Consequências para UX:

- linguagem simples e direta;
- ações identificadas por texto, não apenas por ícones;
- poucos elementos concorrendo pela atenção;
- hierarquia visual evidente;
- feedback imediato após ações;
- formulários divididos em etapas curtas;
- prevenção de erros e possibilidade de retomar tarefas;
- mensagens explicando o problema e como resolvê-lo;
- evitar termos técnicos como “payload”, “endpoint”, “recurso” ou “status HTTP” na interface.

### 2.4 Princípio central

O aplicativo deve responder rapidamente a quatro perguntas do proprietário:

1. Quais imóveis estão cadastrados?
2. Em que situação está cada anúncio?
3. Existe algo que exige minha atenção?
4. O que posso fazer agora?

O app deve transmitir **clareza, autonomia e controle**, não parecer um painel administrativo complexo.

---

## 3. Escopo funcional

### 3.1 Dentro do escopo inicial

- Aplicativo mobile Android, consumindo a API já existente.
- Autenticação e sessão do proprietário, conforme suporte real da API.
- Home/resumo da carteira.
- Listagem completa de imóveis.
- Busca e filtros da carteira.
- Detalhes do imóvel.
- Gestão do anúncio associado ao imóvel.
- Cadastro guiado de imóvel/anúncio, respeitando o modelo existente.
- Edição de dados.
- Gestão de fotos e vídeo, conforme regras reais do produto e API.
- Estados de publicação, análise, pendência, reprovação, pausa ou outros que realmente existam.
- Notificações e atividades, se houver suporte na API.
- Mensagens/contatos de interessados, somente se o backend disponibilizar esse domínio.
- Perfil e configurações essenciais.
- Estados de carregamento, vazio, erro, offline e sucesso.
- Persistência segura da sessão e tratamento de expiração de token.
- Testes e documentação técnica.

### 3.2 Fora do escopo inicial

Não desenvolver nesta etapa, salvo confirmação explícita:

- experiência do inquilino/locatário;
- busca pública de imóveis;
- favoritos de imóveis para locatários;
- pagamentos, cobrança, repasses ou gestão financeira;
- contratos de locação;
- gestão de inquilinos;
- controle de aluguel recebido;
- agendamento de visitas;
- calendário de disponibilidade;
- chat em tempo real, caso não exista na API;
- painel administrativo/moderação;
- criação ou alteração do backend;
- funcionalidades comerciais, planos pagos ou monetização;
- integração com serviços externos não necessários ao fluxo do proprietário.

Não inferir que “mensagens” significa chat completo. Pode ser apenas formulário de contato ou registro de interesse. Investigar o que existe.

---

## 4. Distinção fundamental: Imóvel x Anúncio

A arquitetura e a interface devem respeitar a separação conceitual já identificada no ecossistema:

- **Imóvel:** entidade física/cadastral, com endereço, características, cômodos e mídias.
- **Anúncio:** publicação associada a um imóvel, com título, descrição, preço, finalidade, situação de publicação e dados exibidos ao interessado.

Um proprietário pode possuir um imóvel cadastrado sem necessariamente possuir um anúncio publicado/ativo. Um imóvel também pode ter estados cadastrais distintos do estado do anúncio.

Claude deve verificar essa distinção no código e na API, identificar cardinalidade e regras reais, e documentar como ela será representada no app.

**Não reduzir automaticamente os dois conceitos a uma única entidade ou um único status.**

A interface deve evitar confundir o usuário. Quando apropriado, usar expressões como “Imóvel cadastrado” e “Situação do anúncio”.

---

## 5. Contexto técnico conhecido e pontos a verificar

Há documentação anterior do ecossistema que descreve a seguinte arquitetura planejada:

- aplicação web React;
- backend web Node.js/Express;
- backend mobile Django REST Framework;
- PostgreSQL compartilhado;
- API mobile com prefixo planejado `/api/v1/`;
- autenticação JWT própria para o backend Django;
- recursos separados para autenticação, usuários, imóveis, anúncios, mídias e notificações;
- Cloudinary para fotos/vídeos;
- Firebase Cloud Messaging para push;
- documentação OpenAPI/Swagger prevista.

Essa documentação é uma **referência arquitetural histórica**, não prova de que todos esses serviços, endpoints ou recursos estejam atualmente implementados e disponíveis.

### 5.1 Verificação obrigatória da API

Antes de especificar integrações como definitivas, Claude deve localizar e inspecionar:

- repositório da API mobile;
- documentação Swagger/OpenAPI atual;
- rotas e views;
- serializers e modelos;
- autenticação e refresh token;
- permissões e isolamento por proprietário;
- upload e remoção de mídias;
- estados e transições de anúncios;
- paginação, filtros e ordenação;
- respostas de erro;
- endpoints de perfil;
- endpoints de notificações;
- endpoints de mensagens/interesses, se existirem.

Se houver API web e API mobile, identificar qual delas é o contrato oficial para o aplicativo e se a autenticação é compatível. Não presumir que um token emitido por uma API serve na outra.

### 5.2 Matriz de integração obrigatória

Produzir uma tabela com:

| Domínio | Tela/fluxo do app | Endpoint real | Método | Autenticação | Payload/resposta | Situação |
|---|---|---|---|---|---|---|
| Login | Entrar | A confirmar | A confirmar | A confirmar | A confirmar | Não verificado |
| Usuário | Perfil | A confirmar | A confirmar | A confirmar | A confirmar | Não verificado |
| Imóveis | Carteira | A confirmar | A confirmar | A confirmar | A confirmar | Não verificado |
| Imóveis | Detalhes | A confirmar | A confirmar | A confirmar | A confirmar | Não verificado |
| Anúncios | Status/edição | A confirmar | A confirmar | A confirmar | A confirmar | Não verificado |
| Mídias | Fotos/vídeo | A confirmar | A confirmar | A confirmar | A confirmar | Não verificado |
| Notificações | Atividades | A confirmar | A confirmar | A confirmar | A confirmar | Não verificado |
| Mensagens | Interessados | A confirmar | A confirmar | A confirmar | A confirmar | Não verificado |

Não preencher a coluna “Endpoint real” com nomes imaginados. Se algo não existir, marcar “não encontrado” e indicar o impacto.

---

## 6. Identidade visual e direção de interface

A direção visual foi definida e aprovada em protótipos anteriores.

### 6.1 Paleta

| Token | Cor | Uso |
|---|---|---|
| Primary | `#174F50` | Cabeçalhos, áreas de destaque e identidade |
| Action | `#16877F` | Botões e ações principais |
| Action dark | `#16756D` | Estados ativos e interação |
| Highlight | `#79C9A5` | Indicadores positivos e detalhes |
| Background | `#F7F9FA` | Fundo geral |
| Surface | `#FFFFFF` | Cards e superfícies |
| Text primary | `#183B3B` | Texto principal |
| Text secondary | `#71807E` | Informações auxiliares |
| Border | `#E3E9E8` | Divisórias e contornos |
| Warning | Tons suaves de amarelo | Pendências e análise, quando apropriado |
| Danger | Vermelho moderado | Erros e mensagens novas que exigem atenção |

### 6.2 Tipografia

- Inter como tipografia principal.
- Hierarquia tipográfica consistente.
- Evitar fontes e tamanhos arbitrários por tela.
- Textos auxiliares legíveis em telas pequenas.
- Não reduzir excessivamente fontes para acomodar conteúdo.

### 6.3 Componentes visuais

- Cards brancos com bordas suaves.
- Cantos arredondados moderados.
- Espaçamento consistente.
- Ícones simples e reconhecíveis.
- Botões com rótulos explícitos.
- Navegação inferior persistente nas telas principais.
- Uso de verde escuro com moderação para preservar hierarquia.
- Evitar excesso de sombras, gradientes e elementos decorativos.
- Não transformar todos os elementos em cards: usar agrupamento visual apenas quando melhora a compreensão.

### 6.4 Acessibilidade e responsividade

- Projetar para telas Android pequenas e grandes.
- Respeitar áreas seguras e navegação do sistema.
- Alvos de toque confortáveis.
- Contraste adequado.
- Suporte a escalonamento de fonte quando possível.
- Não depender apenas de cor para comunicar status.
- Prever teclado aberto, rolagem, orientação e telas com pouco espaço.
- Evitar que ações primárias fiquem escondidas atrás do teclado.

---

## 7. Princípios de UX e comportamento

### 7.1 Redução da carga cognitiva

- Uma tarefa principal por tela ou etapa.
- Mostrar informações progressivamente.
- Agrupar campos relacionados.
- Não exibir todas as métricas ao mesmo tempo.
- Evitar duplicar números e informações.
- Manter consistência de padrões entre listagem, detalhes e formulários.

### 7.2 Feedback e prevenção de erros

Toda ação importante deve ter:
- estado de carregamento;
- confirmação de sucesso;
- mensagem de erro compreensível;
- prevenção de envio duplicado;
- confirmação para ações destrutivas ou difíceis de reverter;
- atualização coerente da tela após resposta da API.

### 7.3 Linguagem

Preferir:
- “Publicado”
- “Em análise”
- “Precisa de revisão”
- “Continuar cadastro”
- “Ver mensagens”
- “Atualizar informações”

Evitar mensagens vagas como:
- “Erro inesperado” sem explicação adicional;
- “Falha 400”;
- “Recurso inválido”;
- “Operação concluída” sem dizer o que foi concluído.

### 7.4 Alertas

- Vermelho deve ser reservado para erros, mensagens novas ou atenção realmente urgente.
- Amarelo/âmbar pode indicar pendência ou análise.
- Verde indica sucesso ou publicação ativa.
- Não exibir alerta vermelho em todos os cards.
- Contadores de mensagens devem refletir dados reais e ser atualizados após leitura, conforme API.

---

## 8. Estrutura de navegação proposta

A navegação principal possui quatro destinos:

1. **Início**
2. **Imóveis**
3. **Atividades**
4. **Perfil**

A navegação inferior deve permanecer consistente nas telas principais. Fluxos de cadastro e telas de detalhe podem manter a navegação, ocultá-la ou substituí-la por navegação contextual conforme a decisão de UX — Claude deve justificar a escolha.

### Mapa inicial de telas

```text
Aplicativo
├── Inicialização
├── Autenticação
│   ├── Entrar
│   ├── Recuperar acesso (se suportado)
│   └── Sessão expirada
├── Início
│   ├── Resumo da carteira
│   ├── Atalhos
│   ├── Imóveis recentes
│   └── Pendências prioritárias
├── Imóveis
│   ├── Lista
│   ├── Busca e filtros
│   ├── Detalhes do imóvel
│   ├── Detalhes do anúncio
│   ├── Editar imóvel
│   ├── Editar anúncio
│   ├── Fotos e vídeo
│   └── Ações de anúncio
├── Cadastro
│   ├── Dados básicos
│   ├── Características e cômodos
│   ├── Fotos e vídeo
│   ├── Localização
│   ├── Valores e condições
│   ├── Título e descrição
│   ├── Revisão
│   └── Resultado do envio
├── Atividades
│   ├── Lista de atividades/notificações
│   └── Detalhe da atividade (se aplicável)
├── Interessados
│   ├── Lista de contatos/mensagens (se suportado)
│   └── Detalhe do contato/conversa (conforme API)
└── Perfil
    ├── Dados pessoais
    ├── Editar perfil
    ├── Preferências
    ├── Ajuda/suporte (se houver)
    └── Sair
```

Este é um mapa inicial de descoberta. Claude deve confirmar quais telas são necessárias após analisar API, regras de negócio e fluxos existentes. Não criar telas para funcionalidades inexistentes.

---

## 9. Especificação funcional das telas

Para CADA tela, Claude deverá documentar:
- objetivo;
- público/ator;
- origem e destinos de navegação;
- hierarquia de conteúdo;
- componentes;
- campos e validações;
- ações disponíveis;
- regras de negócio;
- dados exigidos pela API;
- estados de carregamento, vazio, erro e sucesso;
- comportamento offline;
- acessibilidade;
- critérios de aceite;
- dependências técnicas.

### 9.1 Inicialização / Splash

**Objetivo:** apresentar a marca e decidir o próximo destino sem demora.

Comportamento:
- carregar configurações essenciais;
- verificar se há sessão válida;
- encaminhar para Home ou Login;
- tratar indisponibilidade da API sem loop infinito;
- evitar tela de carregamento prolongada sem feedback.

### 9.2 Autenticação

**Objetivo:** permitir que o proprietário acesse apenas seus próprios dados.

Claude deve verificar os métodos de autenticação reais da API. Especificar:
- campos exigidos;
- máscara e validação;
- exibição/ocultação de senha;
- loading e prevenção de duplo envio;
- mensagens de credenciais inválidas;
- tratamento de bloqueio/rate limit;
- persistência segura dos tokens;
- renovação de token;
- logout e invalidação;
- sessão expirada;
- recuperação de acesso, apenas se suportada.

Não implementar login fictício ou autenticação local como se fosse real.

### 9.3 Home — Início

**Objetivo:** funcionar como centro de controle rápido do proprietário.

Estrutura visual aprovada:
1. Cabeçalho com identidade Aluguel360 e acesso a notificações.
2. Saudação curta, sem ocupar espaço excessivo.
3. Resumo compacto “Minha carteira de imóveis”.
4. Quantidade total de imóveis em destaque moderado.
5. Barra segmentada para distribuição dos anúncios por status, quando os dados existirem.
6. Atalho leve “Cadastrar novo imóvel”.
7. Seção “Meus imóveis” ou imóveis recentes, com cards compactos.
8. Aviso discreto de pendência prioritária, quando houver.
9. Navegação inferior.

Regras:
- Não virar dashboard administrativo cheio de gráficos.
- Não repetir o mesmo total em várias áreas.
- Não inventar métricas sem fonte.
- Mostrar apenas alertas que exigem ação ou informação útil.
- O resumo deve derivar dos dados reais da API.
- A lista da Home é resumida; a seção Imóveis é a carteira completa.

### 9.4 Imóveis — Listagem completa

**Objetivo:** localizar e acompanhar qualquer imóvel do proprietário.

Elementos:
- título “Meus imóveis”;
- descrição curta;
- resumo da carteira, se útil e sem duplicar a Home;
- ação “Cadastrar novo imóvel”;
- campo de busca;
- filtros por situação;
- lista paginada ou com carregamento incremental;
- cards de imóveis;
- estado vazio e ação para cadastrar.

Busca:
- pesquisar pelos campos realmente disponíveis (ex.: nome/título, endereço);
- debounce se necessário;
- limpar busca;
- manter filtros e busca de forma previsível;
- não prometer busca por campos que a API não suporta sem filtro local viável.

Filtros candidatos, a confirmar com API:
- Todos;
- Publicados;
- Em análise;
- Rascunhos;
- Com pendências;
- Pausados;
- Reprovados.

Não exibir filtro sem estado correspondente na API ou sem regra de derivação confirmada.

Card de imóvel:
- imagem principal/thumbnail;
- título ou identificação;
- localização resumida;
- preço, quando houver anúncio;
- status do anúncio claramente identificado;
- indicador de mensagens/interesses novos somente se existir esse dado;
- affordance visual de acesso aos detalhes.

O card inteiro pode abrir detalhes. Não sobrecarregar a listagem com múltiplos botões.

Ordenação:
- definir padrão a partir do comportamento existente ou decisão explícita;
- documentar opções suportadas;
- não inventar ordenação no servidor.

Paginação:
- usar o contrato real da API;
- preservar posição ao retornar de detalhes quando possível;
- tratar carregamento da próxima página e falha de paginação.

### 9.5 Detalhes do imóvel

**Objetivo:** oferecer visão completa da entidade física e acesso ao gerenciamento.

Conteúdo possível, conforme dados reais:
- galeria/foto de capa;
- nome/título;
- endereço ou localização resumida;
- características;
- cômodos;
- comodidades;
- mídias;
- informações cadastrais;
- anúncio associado e seu status;
- ações disponíveis.

Separar visualmente:
- **Informações do imóvel**
- **Informações do anúncio**
- **Ações de gerenciamento**

Se houver mais de um anúncio por imóvel, a interface deve representar isso de acordo com a regra real.

### 9.6 Detalhes do anúncio

**Objetivo:** explicar a situação da publicação e permitir ações válidas.

Mostrar:
- situação atual;
- preço e condições;
- título e descrição;
- prévia ou acesso à visualização pública, se houver rota;
- data de publicação/atualização, se disponível;
- justificativa de pendência ou reprovação, se API fornecer;
- ações válidas conforme estado.

As transições de estado devem ser derivadas da API. Claude deve criar uma tabela de estados e transições confirmadas.

Exemplo de estados a investigar (não assumir que todos existem):
- rascunho;
- aguardando análise;
- publicado/ativo;
- pausado;
- pendente de correção;
- reprovado;
- expirado;
- encerrado.

### 9.7 Cadastro de imóvel/anúncio

**Objetivo:** permitir cadastrar um novo imóvel e criar/publicar anúncio, conforme separação de domínio existente.

O fluxo deve ser guiado e dividido em etapas curtas. Claude deve inspecionar o formulário web e a API para descobrir os campos obrigatórios e a ordem correta.

Etapas candidatas:
1. Dados básicos do imóvel.
2. Características e cômodos.
3. Fotos e vídeo.
4. Localização.
5. Preço e condições.
6. Título e descrição do anúncio.
7. Revisão e envio.

Essas etapas são uma proposta de UX, não uma afirmação sobre o contrato atual.

Requisitos:
- progresso visível (“Etapa X de Y”);
- explicar previamente o que será necessário, principalmente fotos e vídeo;
- salvar progresso/rascunho se a API suportar;
- se não suportar, avaliar persistência local segura e explicar limitações;
- validação contextual por etapa;
- não apagar dados ao voltar;
- permitir revisar e editar etapas anteriores;
- resumo final baseado nos dados preenchidos;
- impedir envio se faltarem campos obrigatórios;
- após envio, apresentar resultado e próximo passo;
- diferenciar imóvel cadastrado de anúncio enviado/publicado.

#### Características e cômodos

A documentação anterior do produto indica uma regra importante: as exigências de fotos podem depender dos cômodos declarados. Claude deve confirmar essa regra no backend.

Se confirmada:
- slots de foto devem ser gerados dinamicamente;
- mostrar claramente quantas fotos são exigidas e quantas já foram adicionadas;
- indicar a qual cômodo cada mídia pertence;
- não permitir que a interface declare concluído se faltarem mídias obrigatórias;
- explicar requisitos antes do usuário chegar à etapa de upload.

#### Fotos e vídeo

Investigar:
- formatos permitidos;
- tamanho máximo;
- quantidade máxima;
- duração mínima/máxima do vídeo;
- formatos de vídeo;
- upload direto ou via backend;
- necessidade de URL pré-assinada;
- Cloudinary ou outro storage;
- associação da mídia a imóvel, cômodo ou anúncio;
- ordenação;
- foto de capa;
- exclusão e substituição;
- processamento e estados de upload.

UX:
- mostrar progresso por arquivo;
- permitir cancelar/repetir upload quando possível;
- diferenciar upload, processamento e falha;
- não bloquear a tela inteira para uma única mídia;
- orientar o usuário sobre enquadramento e qualidade;
- não usar imagens fictícias como se fossem arquivos enviados.

#### Localização

Confirmar campos e geocodificação reais.
Possíveis dados: CEP, logradouro, número, complemento, bairro, cidade, UF, coordenadas e ponto no mapa.
Não assumir que ViaCEP, mapa ou geolocalização já estão conectados.
Definir privacidade: não expor número exato publicamente se a regra do produto não permitir.

#### Preço e condições

Levantar os campos reais e suas regras:
- valor do aluguel;
- condomínio;
- IPTU;
- caução/garantias;
- periodicidade;
- taxas adicionais;
- negociação;
- finalidade/tipo de locação.

Não inventar campos. Exibir moeda brasileira e validação apropriada.

#### Revisão e envio

Mostrar dados reais, não checklist estático.
- destacar campos incompletos;
- permitir voltar à etapa correspondente;
- explicar consequências do envio;
- apresentar loading;
- tratar sucesso, análise e falha de forma distinta.

### 9.8 Edição

A edição deve respeitar a separação imóvel/anúncio:
- dados cadastrais do imóvel;
- dados de publicação;
- mídias;
- localização.

Claude deve identificar quais campos podem ser editados em cada estado do anúncio. Se a API bloquear edição durante análise, a interface precisa informar isso em linguagem simples.

### 9.9 Atividades e notificações

**Objetivo:** mostrar eventos importantes relacionados à carteira.

Investigar se a API oferece:
- notificações persistidas;
- push;
- leitura/não leitura;
- categorias;
- data/hora;
- deep links para imóvel/anúncio;
- paginação.

Possíveis eventos:
- anúncio aprovado/publicado;
- anúncio reprovado ou pendente;
- alteração de status;
- novo contato/interesse;
- falha de cadastro ou mídia;
- aviso de expiração.

Não criar uma central de notificações baseada apenas em eventos imaginados. Se a API não oferecer esse domínio, apresentar a limitação no plano e sugerir escopo reduzido.

### 9.10 Mensagens/interessados

Este módulo depende totalmente da API. Primeiro determinar se o sistema possui:
- mensagens armazenadas;
- contatos recebidos;
- formulário de interesse;
- telefone/email do interessado;
- conversa encadeada;
- status de leitura;
- resposta do proprietário.

Não chamar de “chat” se for apenas um lead/contato.

Se existir:
- lista agrupada por imóvel;
- identificação do imóvel relacionado;
- indicador de novas mensagens;
- data/hora;
- detalhe da mensagem/contato;
- ação de resposta apenas se houver canal suportado;
- atualização de contadores após leitura.

### 9.11 Perfil

**Objetivo:** permitir consultar e manter os dados do proprietário.

Investigar campos existentes na API:
- nome;
- email;
- telefone;
- foto/avatar;
- endereço ou dados adicionais;
- alteração de senha;
- preferências;
- logout.

Não solicitar dados que não sejam necessários. Não duplicar informações cadastrais em outras telas.

### 9.12 Estados globais e telas auxiliares

Especificar:
- sem internet;
- API indisponível;
- sessão expirada;
- erro de permissão;
- carregamento inicial;
- lista vazia;
- busca sem resultados;
- falha de upload;
- erro de validação;
- operação em andamento;
- ação concluída;
- confirmação de exclusão/pausa;
- acesso negado.

Toda tela deve ter um estado vazio e de erro planejado, não apenas o estado ideal com dados.

---

## 10. Regras de negócio a validar

Claude deve criar uma seção de regras confirmadas e pendentes. Investigar especialmente:

1. Um usuário pode possuir vários imóveis?
2. Um imóvel pode ter vários anúncios?
3. O imóvel pode existir sem anúncio?
4. Quais estados existem para imóvel e anúncio?
5. Quais transições de estado são permitidas?
6. Quem pode aprovar/reprovar anúncios?
7. Quais campos podem ser editados depois da publicação?
8. O que ocorre ao pausar ou encerrar um anúncio?
9. O rascunho é persistido na API?
10. Fotos são obrigatórias por cômodo?
11. Vídeo é obrigatório? Quais são os limites?
12. Como se define a foto de capa?
13. Há limites por usuário para mídia?
14. O proprietário recebe contatos/mensagens?
15. Como são contabilizadas mensagens novas?
16. Há notificações persistidas e push?
17. Quais dados de endereço são privados?
18. Existe exclusão lógica ou definitiva?
19. Como funciona a exclusão de mídia já associada?
20. Há permissões distintas para proprietário, administrador ou outros papéis?

Não resolver ambiguidades com suposições silenciosas.

---

## 11. Arquitetura do aplicativo — o que Claude deve propor

A arquitetura deve ser escolhida após inspeção do projeto e das dependências já existentes.

### 11.1 Critérios para escolha

- compatibilidade com a API existente;
- maturidade da tecnologia;
- manutenção simples;
- boa experiência Android;
- upload confiável de imagens e vídeos;
- navegação clara;
- testes;
- facilidade para gerar APK posteriormente;
- evitar complexidade desnecessária.

Há documentação histórica apontando React Native como cliente mobile esperado, mas Claude deve verificar se essa decisão continua válida e se já existe repositório iniciado. Não migrar ou recomeçar sem justificar.

### 11.2 Camadas a documentar

Propor organização que separe:
- apresentação/telas;
- componentes reutilizáveis;
- navegação;
- estado e regras de interface;
- serviços de API;
- modelos/DTOs;
- autenticação e sessão;
- upload de mídia;
- armazenamento local;
- tratamento de erros;
- tema/design tokens;
- testes.

Não é necessário impor uma arquitetura complexa. A estrutura deve ser proporcional ao tamanho do MVP.

### 11.3 Integração HTTP

Definir:
- base URL por ambiente;
- cliente HTTP centralizado;
- headers;
- bearer token;
- refresh;
- timeout;
- cancelamento de requisição;
- serialização;
- tratamento uniforme de erros;
- logs sem dados sensíveis;
- estratégia de retry segura;
- paginação;
- upload multipart ou mecanismo real da API.

Nunca colocar segredos da API no aplicativo. Variáveis públicas de configuração não são segredos.

### 11.4 Segurança

- armazenar tokens em armazenamento seguro do sistema;
- não persistir senha;
- não expor tokens em logs;
- proteger dados de outros proprietários;
- validar permissões no servidor, não apenas na interface;
- limpar sessão ao sair;
- tratar refresh inválido;
- considerar proteção de telas sensíveis em logs e analytics;
- não incluir credenciais reais no repositório.

### 11.5 Estado e cache

Claude deve definir:
- quais dados são carregados ao entrar;
- quais são atualizados por pull-to-refresh;
- como invalidar cache após edição;
- o que pode ser exibido offline;
- o que nunca pode ser considerado salvo sem confirmação do servidor;
- comportamento ao retornar de uma tela de detalhe.

Evitar cache complexo antes de existir necessidade.

---

## 12. Modelo de dados de interface

Criar modelos de interface alinhados aos DTOs reais da API. Não criar uma segunda fonte de verdade incompatível.

Entidades candidatas a investigar:

- User/Owner;
- Property;
- Room;
- Listing/Announcement;
- Media;
- Notification;
- Message/Lead;
- Address.

Para cada entidade, documentar:
- identificador;
- campos;
- tipos;
- nulabilidade;
- relacionamentos;
- enums;
- campos editáveis;
- origem (API/local);
- campos calculados;
- regras de transformação para UI.

A interface pode criar view models para apresentação, mas deve preservar o significado do domínio.

---

## 13. Estratégia de testes

O plano deve incluir:

### Testes unitários
- validadores;
- formatadores;
- mapeamento DTO → modelo de UI;
- regras de status;
- filtros e busca;
- lógica de formulários.

### Testes de integração
- login/refresh/logout;
- listagem paginada;
- detalhes;
- criação/edição;
- upload;
- atualização de status;
- notificações e mensagens, se disponíveis.

### Testes de interface
- navegação principal;
- busca e filtros;
- formulários;
- validação;
- estados vazios;
- erros de rede;
- sessão expirada;
- telas pequenas.

### Testes manuais em Android
- aparelho ou emulador de tela pequena;
- aparelho de tela grande;
- conexão lenta;
- perda de conexão durante upload;
- retorno do app após ficar em segundo plano;
- teclado e rolagem;
- permissões de câmera/galeria/arquivos, quando necessárias.

---

## 14. Plano de execução que Claude deverá entregar

Organizar em fases pequenas, com dependências e critérios de conclusão.

Sugestão de macrofases:

### Fase 0 — Descoberta e auditoria
- inventário do repositório;
- inventário da API;
- análise da documentação;
- confirmação de stack;
- fluxos existentes;
- lacunas e riscos;
- matriz API × telas.

**Saída:** relatório de descoberta e lista de decisões pendentes.

### Fase 1 — Produto e UX
- mapa de navegação;
- jornada do proprietário;
- especificação de todas as telas;
- wireframes textuais;
- estados de tela;
- regras de negócio;
- critérios de aceite;
- consistência visual.

**Saída:** especificação funcional e UX aprovada.

### Fase 2 — Arquitetura técnica
- stack confirmada;
- estrutura de pastas;
- navegação;
- gerenciamento de estado;
- camada API;
- autenticação;
- persistência;
- upload;
- estratégia de testes.

**Saída:** arquitetura técnica e plano de implementação.

### Fase 3 — Fundação do aplicativo
- projeto base;
- tema;
- navegação;
- componentes globais;
- cliente HTTP;
- tratamento de erros;
- sessão.

### Fase 4 — Fluxos principais
- login;
- Home;
- carteira de imóveis;
- busca/filtros;
- detalhes;
- perfil básico.

### Fase 5 — Cadastro e gerenciamento
- cadastro;
- edição;
- mídias;
- localização;
- revisão;
- estados de anúncio.

### Fase 6 — Atividades e contatos
- notificações;
- mensagens/interessados, se suportados.

### Fase 7 — Qualidade
- testes;
- acessibilidade;
- responsividade;
- segurança;
- desempenho;
- correção de falhas.

### Fase 8 — Preparação para build
Somente quando solicitado posteriormente:
- configuração Android;
- assinatura;
- variáveis de ambiente;
- build de APK;
- instalação e validação;
- documentação de geração.

**Importante:** nesta solicitação, Claude deve planejar a Fase 8, mas não executá-la nem gerar APK.

Para cada fase, apresentar:
- objetivo;
- tarefas;
- dependências;
- arquivos/módulos afetados;
- riscos;
- critérios de aceite;
- testes;
- definição de pronto;
- estimativa relativa (P/M/G), sem inventar horas se não houver base.

---

## 15. Entregáveis obrigatórios de planejamento

Claude deve produzir, antes de implementar:

1. `00-descoberta-e-auditoria.md`
2. `01-visao-do-produto-e-regras.md`
3. `02-mapa-de-navegacao-e-jornadas.md`
4. `03-especificacao-das-telas.md`
5. `04-matriz-api-e-integracoes.md`
6. `05-arquitetura-tecnica.md`
7. `06-modelos-e-estados.md`
8. `07-plano-de-execucao.md`
9. `08-riscos-e-decisoes-pendentes.md`
10. `09-criterios-de-aceite-e-testes.md`

Se Claude considerar que algum documento deve ser combinado, justificar antes. Não omitir conteúdo apenas para reduzir quantidade de arquivos.

---

## 16. Critérios para avaliar a qualidade do plano

O plano só estará pronto para aprovação se:

- todas as telas necessárias estiverem descritas;
- cada tela tiver objetivo, conteúdo, ações e estados;
- a jornada principal do proprietário estiver coberta;
- a separação Imóvel/Anúncio estiver respeitada;
- os endpoints forem reais e verificados, ou estiverem explicitamente marcados como pendentes;
- os estados e transições forem derivados do backend;
- a estratégia de autenticação estiver clara;
- upload de mídia estiver tecnicamente compreendido;
- pendências e mensagens não forem inventadas;
- houver critérios de aceite verificáveis;
- o escopo do MVP estiver protegido contra funcionalidades extras;
- não houver geração de APK nesta fase.

---

## 17. Questões que exigem confirmação explícita

Claude deve consolidar perguntas em uma lista curta, priorizada por impacto. Exemplos:

- O aplicativo consumirá a API mobile Django descrita na documentação ou outra API atualmente implantada?
- O repositório mobile já existe? Qual stack foi iniciada?
- O login do app será feito com a conta já usada no site?
- A API já suporta refresh de JWT?
- Existe endpoint real de mensagens/interessados?
- Existem notificações persistidas ou apenas push?
- O cadastro de imóvel e anúncio é uma operação única ou separada?
- Quais status de anúncio estão implementados?
- O rascunho pode ser salvo no servidor?
- A API já suporta upload de fotos/vídeos diretamente do app?

Não interromper a análise por questões que podem ser respondidas inspecionando o código. Primeiro pesquisar. Perguntar apenas o que continuar ambíguo.

---

## 18. Diretriz de colaboração e tomada de decisão

Claude deve trabalhar de forma crítica, não apenas concordar com o documento.

Quando encontrar:
- regra contraditória;
- endpoint ausente;
- campo sem validação;
- fluxo incompleto;
- risco de segurança;
- decisão visual que prejudique usabilidade;
- funcionalidade que aumente muito o escopo;

deve explicar o problema, impacto e recomendação.

Não fazer mudanças de escopo silenciosas. Não tratar toda sugestão como requisito confirmado.

Usar estas etiquetas na documentação:

- **CONFIRMADO:** evidência no código/API ou decisão explícita.
- **PROPOSTA:** recomendação de produto/arquitetura ainda não aprovada.
- **PENDENTE:** precisa de informação ou decisão.
- **NÃO SUPORTADO:** não existe na API atual.
- **FORA DO MVP:** não será implementado nesta primeira versão.

---

## 19. Prompt de execução inicial para Claude

Use o texto abaixo como orientação de trabalho:

> Leia integralmente o documento `aluguel360-app-proprietario.md`.
>
> Nesta primeira etapa, você será responsável por arquitetar e planejar o aplicativo mobile Aluguel360 voltado ao proprietário de imóveis. Não gere APK e não comece a implementação completa.
>
> Primeiro, inspecione os repositórios, arquivos e documentação disponíveis. Identifique a API que será consumida e confirme seu contrato real. Existe documentação arquitetural histórica que aponta para React Native e Django REST Framework, mas não considere isso automaticamente como estado atual: valide no código e na documentação atual.
>
> Respeite a distinção entre Imóvel e Anúncio. O aplicativo deve permitir ao proprietário visualizar sua carteira, cadastrar e gerenciar imóveis, acompanhar anúncios, corrigir pendências e acessar atividades e contatos somente quando esses recursos existirem na API.
>
> A experiência deve seguir a identidade visual e os princípios de UX deste documento: interface mobile simples, clara, profissional, com verde escuro `#174F50`, ação `#16877F`, fundo `#F7F9FA`, superfícies brancas e tipografia Inter. O público pode ter pouca familiaridade com tecnologia.
>
> Descreva todas as telas e seus estados, jornadas, regras de negócio, integrações, modelos, arquitetura, testes e critérios de aceite. Produza os dez documentos de planejamento listados na seção 15.
>
> Não invente endpoints, status, payloads ou funcionalidades. Marque lacunas e formule perguntas apenas depois de esgotar a inspeção dos materiais disponíveis.
>
> Entregue primeiro um resumo executivo, as descobertas confirmadas, as principais lacunas e o plano de execução proposto. Aguarde validação antes de iniciar a implementação.
>
> A geração do APK será solicitada em uma etapa posterior, quando o aplicativo estiver concluído e validado.

---

## 20. Definição de sucesso do aplicativo

O aplicativo será considerado bem-sucedido quando um proprietário conseguir, sem assistência técnica:

- entrar na própria conta;
- entender rapidamente a situação da sua carteira;
- localizar um imóvel;
- compreender o estado do anúncio;
- identificar e resolver uma pendência;
- cadastrar ou editar um imóvel sem perder o progresso;
- enviar mídias com feedback claro;
- acompanhar o resultado de uma publicação;
- acessar contatos/atividades quando disponíveis;
- confiar que as informações exibidas correspondem ao servidor.

O foco não é ter muitas funcionalidades. É permitir que o proprietário controle seus anúncios com segurança, clareza e o mínimo de esforço desnecessário.

---

**Fim do documento.**  
**Próxima ação:** Claude deve realizar a descoberta e entregar o plano. Nenhuma implementação ou geração de APK deve começar antes da aprovação desse planejamento.
