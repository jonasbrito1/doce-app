# Análise Detalhada dos Projetos

**Data:** 16/02/2026
**Total de Projetos:** 30

---

## Resumo Executivo

| Categoria | Quantidade |
|---|---|
| **Total de projetos** | 30 |
| **Projetos Node.js** | 6 |
| **Projetos PHP** | 4 |
| **Projetos híbridos** | 1 |
| **Com Git** | 9 |
| **Com Docker** | 11 |
| **Com TypeScript** | 3 |
| **Com Prisma** | 2 |

---

## Projetos Node.js Detalhados

### 1. bjjmasters
- **Stack:** Next.js, React, TypeScript, Prisma, PostgreSQL
- **Features:** NextAuth.js, Tailwind CSS, Radix UI, Zod validation
- **Propósito:** Sistema de gestão para academia de BJJ
- **Docker:** ✅ Sim
- **Git:** ❌ Não

### 2. doce-app
- **Stack:** Next.js, React, TypeScript, Prisma, PostgreSQL
- **Features:** NextAuth.js, Tailwind CSS, Radix UI, React Hook Form, Recharts
- **Propósito:** Sistema de gestão para doceria/vendas
- **Docker:** ✅ Sim
- **Git:** ✅ Sim

### 3. hall-app-main
- **Stack:** Next.js, React, TypeScript, Turborepo (monorepo)
- **Features:** Stripe payments, React Quill, Cypress E2E, Faker.js
- **Propósito:** Gestão de salões de festas com pagamentos
- **Docker:** ✅ Sim
- **Git:** ❌ Não

### 4. gbcidadenova-master
- **Nome:** gracie-barra-sistema
- **Stack:** Node.js, MySQL
- **Propósito:** Sistema para franquia Gracie Barra
- **Docker:** ❌ Não
- **Git:** ✅ Sim

### 5. horizontedosaber
- **Nome:** horizonte-saber-sistema
- **Stack:** Node.js, MySQL
- **Propósito:** Sistema de gestão escolar
- **Docker:** ✅ Sim
- **Git:** ✅ Sim

### 6. hidroapp
- **Stack:** Node.js + PHP (híbrido), MySQL
- **Propósito:** Sistema de manutenção hidráulica
- **Docker:** ✅ Sim
- **Git:** ❌ Não

---

## Projetos PHP Detalhados

### 1. faturamentoaddee
- **Stack:** PHP, Composer, MySQL, PHPSpreadsheet
- **Propósito:** Sistema de faturamento/invoicing
- **Docker:** ✅ Sim
- **Git:** ❌ Não

### 2. helpdeskV2
- **Stack:** PHP (Laravel-style), MySQL
- **Estrutura:** app/, config/, database/, vendor/
- **Propósito:** Sistema de helpdesk/suporte
- **Docker:** ❌ Não
- **Git:** ❌ Não

### 3. licitasisv3
- **Stack:** PHP, Composer, MySQL, PHPSpreadsheet, PHPMailer, mPDF
- **Propósito:** Sistema de licitações públicas
- **Docker:** ✅ Sim
- **Git:** ✅ Sim

### 4. tsi_sistema
- **Stack:** PHP, MySQL
- **Propósito:** Sistema de TI/RMM
- **Docker:** ✅ Sim
- **Git:** ✅ Sim

---

## Outros Projetos (estrutura básica ou não analisados)

### Governança/Finanças
- **i9script** - Sistema de governança/Kanban (Docker + Git)
- **i9Money** - Sistema financeiro
- **rotalucro** - Sistema de gestão financeira

### Saúde
- **Healthix** - Plataforma de saúde (Docker + Git)

### Compliance/Legal
- **easycompliance** - Sistema de compliance (Docker + Git)
- **CONTRATOS** - Gestão de contratos

### Licitações/Governo
- **LicitaEvolution** - Evolução do sistema de licitações
- **licitasisv2** - Versão anterior do licitasisv3

### ERP
- **EvolutionERP** - Sistema ERP completo (Git)
- **Evolution** - Portal com múltiplos sub-apps

### Educação/Guias
- **Guia** - Sistema de guias
- **guia_do_empreendedor** - Portal para empreendedores

### Serviços
- **serveja** - Sistema não identificado
- **publicore** - Sistema público
- **graciebarra_sistemaV2** - Versão 2 do sistema Gracie Barra

### Suporte
- **helpdesk** - Sistema de suporte (versão 1)

### Outros
- **chatmaxi** - Sistema de chat/comunicação
- **srm_tsiv2** - Sistema SRM/TSI versão 2
- **uniao** - Sistema não identificado
- **Nova pasta** - Pasta vazia ou em desenvolvimento

---

## Tecnologias por Frequência

### Mais Usadas (Sr Level)
1. **JavaScript/TypeScript** - 6+ projetos
2. **React** - 3 projetos principais
3. **Next.js** - 3 projetos principais
4. **MySQL** - 6+ projetos
5. **PostgreSQL** - 2 projetos (com Prisma)
6. **PHP** - 8+ projetos
7. **Docker** - 11 projetos
8. **Git** - 9 projetos

### Intermediárias (Mid Level)
- **Prisma ORM** - 2 projetos
- **NextAuth.js** - 2 projetos
- **Tailwind CSS** - 3 projetos
- **Docker Compose** - 11 projetos
- **Webpack/Babel** - Implícito em projetos Next.js

### Iniciante (Jr Level)
- **MongoDB** - Não identificado explicitamente
- **Jest/Mocha** - Não identificado explicitamente
- **Python** - Usado em scripts auxiliares

### Não Usado
- **Azure Cloud**
- **Kubernetes**
- **PowerShell**
- **Selenium**
- **Immutable JS**

---

## Setores de Experiência

1. **Gestão Empresarial** - ERP, faturamento, contratos
2. **Educação** - Sistemas escolares, academias esportivas
3. **Governo** - Licitações públicas, procurement
4. **Saúde** - Plataformas de saúde
5. **Financeiro** - Gestão financeira, billing
6. **Serviços de Campo** - Manutenção, utilities
7. **SaaS** - Plataformas multi-tenant
8. **Suporte** - Helpdesk, ticketing

---

## Padrões Arquiteturais Identificados

- ✅ **MVC** (Laravel, CodeIgniter)
- ✅ **API REST** (Next.js API Routes, PHP endpoints)
- ✅ **SSR/SSG** (Next.js)
- ✅ **Monorepo** (Turborepo em hall-app)
- ✅ **ORM** (Prisma, Eloquent)
- ✅ **Authentication** (NextAuth.js, custom PHP)
- ✅ **Containerization** (Docker)
- ⚠️ **Microservices** (evidências em alguns projetos)
- ❌ **Kubernetes** (não identificado)
- ❌ **CI/CD explícito** (não identificado em configs)

---

## Recomendações para o Currículo

### Destacar
1. Volume de projetos (~30)
2. Diversidade de setores
3. Stack moderna (Next.js, TypeScript, Prisma)
4. Experiência com Docker
5. Full-stack completo (frontend + backend + database)

### Adicionar ao Currículo
- Certificações (se houver)
- Links para repositórios públicos
- Portfolio online
- Casos de sucesso específicos

### Habilidades a Desenvolver
- Kubernetes
- CI/CD pipelines formais (GitHub Actions, GitLab CI)
- Testes automatizados (Jest, Mocha, Cypress)
- Cloud providers (AWS, Azure, GCP)
- Monitoramento (Sentry, DataDog, New Relic)
