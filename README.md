# 🎁 Amigo Secreto

Organize seu Amigo Secreto de forma simples e divertida!

## Features

- 🔐 Auth via Google ou email/senha (Supabase Auth)
- 👥 Crie grupos e convide amigos com código
- 🎯 Sorteio automático na data marcada (ou manual pelo admin)
- 🎁 Sugestões de presentes com links (Amazon, Mercado Livre, etc.)
- 💰 Limite de valor configurável por grupo (BRL, USD, EUR)
- 🌍 Bilíngue: Português (BR) e English
- 🎨 3 temas: Limpo & Moderno, Festivo & Divertido, Escuro & Elegante
- 📱 Responsivo (mobile + desktop)

## Tech Stack

- **Frontend:** Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend:** Next.js API Routes
- **Auth & DB:** Supabase (PostgreSQL + Auth)
- **i18n:** next-intl
- **Hosting:** Vercel
- **Icons:** Lucide React

## Setup

### 1. Clone & Install

```bash
git clone https://github.com/SEU-USUARIO/amigo-secreto.git
cd amigo-secreto
npm install
```

### 2. Supabase Setup

1. Crie um projeto em [supabase.com](https://supabase.com)
2. Vá em **SQL Editor** e execute o conteúdo de `supabase/migrations/001_initial_schema.sql`
3. Vá em **Authentication > Providers** e habilite:
   - **Email** (já vem habilitado)
   - **Google** (configure com suas credenciais OAuth do Google Cloud Console)
4. Em **Authentication > URL Configuration**, adicione:
   - Site URL: `http://localhost:3000` (dev) ou seu domínio Vercel
   - Redirect URLs: `http://localhost:3000/api/auth/callback`

### 3. Environment Variables

```bash
cp .env.local.example .env.local
```

Preencha com seus valores do Supabase:
- `NEXT_PUBLIC_SUPABASE_URL` → Settings > API > Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` → Settings > API > anon public key
- `SUPABASE_SERVICE_ROLE_KEY` → Settings > API > service_role key (apenas para o cron)
- `DRAW_SECRET_KEY` → Gere um valor aleatório para proteger o endpoint de cron

### 4. Run Locally

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

### 5. Deploy to Vercel

1. Push para o GitHub
2. Conecte o repositório no [Vercel](https://vercel.com)
3. Adicione as environment variables no Vercel
4. O Vercel Cron Job vai rodar a cada hora para auto-sorteio
5. Configure o `CRON_SECRET` no Vercel para proteger o endpoint

## Project Structure

```
amigo-secreto/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/callback/     # OAuth callback
│   │   │   ├── draw/              # Manual draw endpoint
│   │   │   └── cron/auto-draw/    # Auto-draw cron
│   │   ├── dashboard/             # User's groups
│   │   ├── group/[id]/            # Group detail
│   │   ├── login/                 # Auth page
│   │   ├── settings/              # User settings
│   │   ├── layout.tsx
│   │   └── page.tsx               # Landing
│   ├── components/
│   │   ├── group/                 # Group-related components
│   │   ├── layout/                # Navbar
│   │   └── theme/                 # Theme switcher
│   ├── hooks/
│   │   └── useTheme.ts
│   ├── lib/
│   │   ├── supabase/              # Supabase clients
│   │   └── utils.ts               # Helpers + draw algorithm
│   ├── messages/                  # i18n translations
│   ├── styles/
│   │   ├── globals.css
│   │   └── themes.css             # 3 theme definitions
│   └── types/
│       └── database.ts
├── supabase/
│   └── migrations/                # SQL schema
├── vercel.json                    # Cron config
└── package.json
```

## How the Draw Works

1. O admin cria um grupo e define a data do sorteio
2. Membros entram com o código de convite
3. Na data do sorteio (ou manualmente pelo admin):
   - O algoritmo gera uma "derangement" (ninguém tira a si mesmo)
   - Cada membro recebe um `assigned_to` secreto
   - Cada pessoa vê apenas quem tirou + as sugestões dessa pessoa

## License

MIT
