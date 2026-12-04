# Aluguel 360

Sistema web para gerenciamento de locações imobiliárias, desenvolvido como projeto acadêmico com foco na centralização de informações sobre imóveis, contratos, locatários e pagamentos.

## Sobre o Projeto

O Aluguel 360 foi idealizado para auxiliar administradoras imobiliárias e proprietários na gestão do ciclo completo de locação de imóveis.

A proposta é reunir em uma única plataforma funcionalidades que normalmente são controladas por meio de planilhas, documentos e sistemas separados.

## Funcionalidades

### Implementadas

* Cadastro de imóveis
* Cadastro de locatários
* Cadastro de contratos
* Consulta de contratos
* Controle básico de pagamentos
* Dashboard com informações gerais
* **Tela de Perfil do Usuário** com sidebar de navegação
  - Gerenciamento de endereços
  - Configurações de segurança
  - Preferências de privacidade
  - Avaliação de qualidade de anúncios
  - Gerenciamento de fotos e mídias
  - Listagem de imóveis cadastrados
  - Gerenciamento de anúncios (Ver [PERFIL_USUARIO.md](PERFIL_USUARIO.md) para detalhes)

### Futuras melhorias

* Assinatura eletrônica de contratos
* Integração com serviços de pagamento
* Notificações automáticas
* Aplicativo mobile
* Relatórios avançados

## Tecnologias Utilizadas

### Front-end

* React 18 + Vite
* Tailwind CSS
* shadcn/ui

### Back-end

* Django 5 (Python 3.12)
* Django REST Framework (DRF)
* Celery + Redis (Processamento Assíncrono)
* Swagger/OpenAPI (drf-spectacular)

### Banco de Dados

* PostgreSQL (com extensão PostGIS para geolocalização)
* Redis (Cache e Broker)

## Arquitetura

```text
Frontend (React/Vite)
        │
        ▼
API REST (Django/DRF)
        │
        ▼
PostgreSQL + Redis
```

## Estrutura do Projeto

```text
aluguel360/
│
├── backend/aluguel360_mobile_api/   # API Django, Celery e Docker Compose
├── public/                          # Assets estáticos do Frontend
├── src/                             # Código fonte do Frontend (React)
├── mds/                             # Documentação, Requisitos e Tarefas
└── package.json                     # Dependências do Frontend
```

## Como Executar (Configuração em um PC Novo)

### Pré-requisitos
* **Node.js** (v18+) e **npm** (para o Frontend React)
* **Python** (3.12+) (caso vá executar o Backend sem Docker)
* **Docker Desktop** (opção recomendada para executar o Backend e seus serviços)

> [!IMPORTANT]
> **Atenção sobre onde executar os comandos:**
> * O comando `npm run dev` pertence **exclusivamente ao Frontend (React)** e deve ser executado na **raiz do projeto** (`aluguel360/`).
> * A pasta `backend/aluguel360_mobile_api/` contém uma API em **Python/Django** e não utiliza `npm`. Executar `npm` dentro do backend causará conflitos e erros com o servidor do Vite.

---

### 1. Clonar o projeto

```bash
git clone https://github.com/site-aluguel360/aluguel360.git
cd aluguel360
```

---

### 2. Configurar e Executar o Backend (Django API)

A API Django pode ser executada de duas maneiras: **Com Docker** (recomendada) ou **Sem Docker** (usando ambiente virtual Python `venv`).

#### Opção A: Executar com Docker (Recomendado)

O Docker Compose inicializa automaticamente todos os serviços necessários: PostgreSQL 16 com PostGIS, Redis 7, Django, Celery e Celery Beat, sem necessidade de instalar dependências nativas no sistema operacional.

1. Navegue até a pasta do backend:
```bash
cd backend/aluguel360_mobile_api
```

2. Crie o arquivo `.env` a partir do exemplo:
* **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
* **Linux / macOS:**
  ```bash
  cp .env.example .env
  ```

3. Construa e suba os containers em segundo plano:
```bash
docker compose up -d --build
```

4. Aplique as migrações no banco de dados:
```bash
docker compose exec django python manage.py migrate
```

5. (Opcional) Crie um superusuário para acessar o Django Admin:
```bash
docker compose exec django python manage.py createsuperuser
```

**Comandos úteis no Docker:**
* Ver logs da API em tempo real: `docker compose logs -f django`
* Parar os containers mantendo os dados: `docker compose stop`
* Subir os containers novamente: `docker compose up -d`
* Parar e remover containers: `docker compose down`

---

#### Opção B: Executar sem Docker (Ambiente Local / Venv)

Caso prefira executar o Django diretamente com Python no seu computador:

1. **Serviços necessários:**
   * Ter o **PostgreSQL 16** (com extensão PostGIS habilitada) e o **Redis 7** instalados e em execução localmente nas portas padrões `5432` e `6379`.
   *(Dica: você pode subir apenas o banco e o redis via Docker se desejar: `docker compose up -d postgres redis`)*.
   * Dependências nativas instaladas no sistema: **GDAL** e **GEOS** (exigidos pelo GeoDjango).

2. Navegue até a pasta do backend:
```bash
cd backend/aluguel360_mobile_api
```

3. Crie e ative um ambiente virtual (`venv`):
* **Windows (PowerShell):**
  ```powershell
  python -m venv venv
  .\venv\Scripts\Activate.ps1
  ```
* **Linux / macOS:**
  ```bash
  python3.12 -m venv venv
  source venv/bin/activate
  ```

4. Crie o arquivo `.env`:
* **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
* **Linux / macOS:**
  ```bash
  cp .env.example .env
  ```
*(Verifique se `DB_HOST=localhost`, `DB_PORT=5432`, `DB_USER` e `DB_PASSWORD` correspondem às credenciais do seu banco local)*.

5. Instale as dependências Python:
```bash
python -m pip install --upgrade pip
pip install -r requirements/development.txt
```

6. Execute as migrações:
```bash
python manage.py migrate
```

7. (Opcional) Crie o superusuário:
```bash
python manage.py createsuperuser
```

8. Inicie o servidor da API Django:
```bash
python manage.py runserver
```

*(Opcional: em outro terminal com a `venv` ativa, inicie o worker do Celery para tarefas assíncronas)*:
```bash
celery -A config worker -l info
```

---

#### Endpoints do Backend (Disponíveis em ambas as opções)
* **API & Documentação Swagger:** [http://localhost:8000/api/docs/](http://localhost:8000/api/docs/)
* **Schema OpenAPI:** [http://localhost:8000/api/schema/](http://localhost:8000/api/schema/)
* **Admin Django:** [http://localhost:8000/admin/](http://localhost:8000/admin/)
* **Health Check:** [http://localhost:8000/health/](http://localhost:8000/health/)

---

### 3. Configurar e Executar o Frontend (React / Vite)

Abra um terminal e certifique-se de estar **na raiz do projeto** (`aluguel360/`), onde o `package.json` está localizado:

```bash
# Se estiver na pasta do backend, retorne à raiz:
cd ../../

# Ou acesse diretamente a pasta raiz do projeto:
cd aluguel360
```

1. Instale as dependências:
```bash
npm install
```

2. Inicie o servidor de desenvolvimento do React/Vite:
```bash
npm run dev
```

O Frontend estará disponível em:
* [http://localhost:5173/](http://localhost:5173/)

> [!TIP]
> **Resolução de conflito de porta (`Port in use` / `Found another Vite dev process`):**
> Se ao rodar `npm run dev` surgir um aviso informando que já existe outro processo Vite ativo na porta 5173 (PID `XXXX`), você pode encerrar o processo anterior no PowerShell executando:
> ```powershell
> Stop-Process -Id <PID> -Force
> ```

---

### 4. Popular Banco de Dados de Teste (Seeds)

O projeto possui dados de exemplo (proprietários, anúncios e fotos) prontos para desenvolvimento e testes.

**Executando com Docker:**
```bash
# 1. Limpa o banco atual (preserva a conta admin@admin.com)
docker exec aluguel360_mobile_api-django-1 python manage.py reset_demo_database

# 2. Carrega proprietários, imóveis, anúncios e fotos
docker exec aluguel360_mobile_api-django-1 python manage.py seed_imoveis
```

**Executando sem Docker (com a venv ativa no terminal):**
```bash
cd backend/aluguel360_mobile_api
python manage.py reset_demo_database
python manage.py seed_imoveis
```

---

## Fluxo Principal

```text
Cadastro de Imóvel
        ↓
Cadastro de Locatário
        ↓
Criação de Contrato
        ↓
Controle de Pagamentos
        ↓
Acompanhamento da Locação
```

## Objetivos Acadêmicos

Este projeto foi desenvolvido para aplicação prática dos conceitos de:

* Engenharia de Software
* Desenvolvimento Web Full Stack
* Banco de Dados
* Arquitetura em Camadas
* Metodologias Ágeis
* Integração Front-end e Back-end

## Equipe

* Nome dos integrantes
* Curso
* Instituição

## Licença

Projeto desenvolvido para fins acadêmicos.
