# Academia X — Site Oficial

Ecossistema digital premium para a **Academia X**, localizada em Ariquemes – RO. Interface dark ultra-moderna com agendamento interativo, chat integrado e mapa estilizado.

---

## Visão Geral

Landing page completa construída com React 18, Tailwind CSS v4 e Motion. Design focado em contraste total (preto e off-white), glassmorphism e animações fluidas — experiência equivalente a um app nativo de luxo tanto no mobile quanto no desktop.

---

## Funcionalidades

- **Hero Section** — Tipografia Impact em garrafal com animação de entrada, subtítulo motivacional e botão CTA com pulso contínuo
- **Agendamento Interativo** — Fluxo em 4 etapas (Modalidade → Dia → Horário → Confirmação) com transições animadas e validação de campos
- **Horários em Tempo Real** — Status Aberto/Fechado calculado dinamicamente com indicador pulsante verde, tabela semanal completa
- **Cards de Estrutura** — Espaço Amplo, Equipamentos de Ponta e Ambiente Climatizado com imagens em escala de cinza e hover com elevação
- **FAQ com Accordion** — 6 perguntas frequentes com animação de altura suave
- **Chat Flutuante** — Assistente virtual com respostas contextuais, indicador de digitação animado e glassmorphism
- **Mapa Grayscale** — Google Maps embed com filtro escuro integrado ao tema
- **Navbar Glassmorphism** — Blur dinâmico que aumenta ao rolar a página, menu mobile animado

---

## Stack Técnica

| Camada | Tecnologia |
| --- | --- |
| Framework | React 18 + Vite 6 |
| Estilização | Tailwind CSS v4 |
| Animações | Motion (motion/react) |
| Ícones | Lucide React |
| Tipografia | Impact · Barlow · Barlow Condensed · JetBrains Mono |
| Linguagem | TypeScript |

---

## Instalação e Uso

**Pré-requisito:** Node.js 18+ e pnpm instalados.

```bash
# Clonar o repositório
git clone https://github.com/wesleygabryel/academia-x.git
cd academia-x

# Instalar dependências
pnpm install

# Iniciar em modo desenvolvimento
pnpm dev

# Build para produção
pnpm build
```

O servidor de desenvolvimento inicia em `http://localhost:5173`.

---

## Estrutura do Projeto

```text
src/
├── app/
│   └── App.tsx          # Componente principal com todas as seções
├── styles/
│   ├── fonts.css        # Import Google Fonts (Barlow, JetBrains Mono)
│   ├── theme.css        # Tokens de design (paleta dark premium)
│   └── index.css        # Configuração Tailwind + camada base
```

---

## Paleta de Cores

| Token | Valor | Uso |
| --- | --- | --- |
| `--background` | `#000000` | Fundo da página |
| `--foreground` | `#FAFAFA` | Texto e elementos primários |
| `--card` | `#0d0d0d` | Superfícies de cards e seções alternadas |
| `--muted-foreground` | `#737373` | Textos secundários e labels |
| `--border` | `rgba(250,250,250,0.08)` | Divisórias e contornos |

---

## Seções da Página

```text
/
├── Navbar          glassmorphism, sticky, mobile-first
├── Hero            Impact display, CTA com pulso, stats
├── Agendamento     fluxo 4 etapas, confirmação elegante
├── Horários        status em tempo real + tabela semanal
├── Estrutura       3 cards com fotos + hover animation
├── FAQ             accordion com 6 perguntas
├── Localização     Google Maps grayscale embed
└── Footer          contato, redes sociais, copyright
    └── Chat        flutuante, canto inferior direito
```

---

## Endereço

R. dos Inocentes — Jardim Jorge Teixeira, Ariquemes – RO

---

## Licença

Este projeto é de uso exclusivo da Academia X. Todos os direitos reservados.
