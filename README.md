# Terravo Client

A sustainable luxury travel platform built with Next.js App Router.

## Tech Stack

| Technology | Version |
|------------|---------|
| Next.js | 16.x |
| React | 19.x |
| TypeScript | 5.x |
| Tailwind CSS | 3.x |
| Recharts | 3.x |
| Framer Motion | 13.x |

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm

### Installation

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

```bash
pnpm dev       # Start development server
pnpm build     # Build for production
pnpm start     # Start production server
pnpm lint      # Run ESLint
```

## Project Structure

```
src/
├── app/              # Next.js App Router pages
│   ├── admin/        # Admin panel routes
│   ├── blog/         # Blog routes
│   ├── packages/     # Travel packages
│   ├── shop/         # Shop routes
│   └── transport/    # Transport routes
├── assets/           # Images and media
├── components/       # Reusable UI components
│   ├── admin/        # Admin-specific components
│   ├── common/       # Shared components (Navbar, Footer, etc.)
│   └── homepage/     # Homepage sections
├── lib/              # Utilities and services
│   ├── api/          # API client
│   ├── context/      # React contexts (Auth, Cart, Toast, etc.)
│   ├── hooks/        # Custom hooks
│   └── i18n/         # Internationalization
├── page-components/  # Page-level components
└── styles/           # Global styles
```

## Features

- TypeScript throughout
- Next.js App Router with server-side rendering
- Tailwind CSS styling
- Responsive design
- Dark mode support
- Internationalization (i18n)
- Admin dashboard with charts and analytics
- Authentication with better-auth
- Image uploads via Cloudinary
