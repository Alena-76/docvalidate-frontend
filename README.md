# DocValidate Frontend

React + TypeScript + Vite frontend for the DocValidate Spring Boot API.
Styled after the **ING Belgium** brand identity.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start dev server (proxies /api → localhost:8080)
npm run dev

# App: http://localhost:3000
```

Make sure the Spring Boot backend is running on port 8080 first.

---

## 📁 Structure

```
src/
├── styles/
│   └── ing-design.css        # ING brand design system (CSS variables, components)
├── types/
│   └── index.ts              # TypeScript types matching Spring Boot DTOs
├── services/
│   ├── api.ts                # Axios instance + JWT interceptor
│   └── documentService.ts    # All API call functions
├── hooks/
│   └── useAuth.tsx           # Auth context + hook (login/logout/hasRole)
├── components/
│   ├── layout/
│   │   └── Sidebar.tsx       # Navigation sidebar
│   └── shared/
│       └── SharedComponents.tsx  # StatusBadge, Spinner, Pagination, etc.
└── pages/
    ├── LoginPage.tsx          # Split-screen ING-branded login
    ├── DashboardPage.tsx      # Stats cards + recent queue preview
    ├── QueuePage.tsx          # Paginated document queue table
    ├── MyAssignmentsPage.tsx  # Documents claimed by current user
    ├── SubmitDocumentPage.tsx # Form + drag-and-drop file upload
    └── DocumentDetailPage.tsx # Full review UI with audit trail + decision modal
```

---

## 🎨 ING Design System

All styling uses CSS custom properties in `ing-design.css`. Key tokens:

| Token | Value | Usage |
|-------|-------|-------|
| `--ing-orange` | `#FF6200` | Primary action color |
| `--ing-navy` | `#1A1A2E` | Sidebar, headings |
| `--ing-orange-pale` | `#FFF0E6` | Hover backgrounds |

**Ready-to-use CSS classes:**
- `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-danger`
- `.card`, `.card-header`, `.card-body`
- `.badge`, `.badge-approved`, `.badge-rejected`, `.badge-pending`, etc.
- `.form-control`, `.form-group`, `.form-label`
- `.alert`, `.alert-success`, `.alert-error`
- `.stat-card` with `::after` top-border accent

---

## 🔑 Key Concepts

| Concept | Where |
|---------|-------|
| Axios JWT interceptor | `services/api.ts` |
| React Query (data fetching, caching, polling) | all pages |
| React Context (auth state) | `hooks/useAuth.tsx` |
| Protected routes | `App.tsx` |
| Optimistic invalidation after mutations | `DocumentDetailPage.tsx` |
| Drag-and-drop file upload | `SubmitDocumentPage.tsx` |

---

## 🔄 Next Steps

- Add React Query DevTools: `npm i @tanstack/react-query-devtools`
- Add form validation with `react-hook-form` (already installed)
- Add toast notifications with a library like `sonner`
- Write tests with Vitest + React Testing Library
- Build for production: `npm run build`
