# AGENTS.md

## Build/Lint/Test Commands
- **Build**: `npm run build` (Vite production build)
- **Lint**: `npm run lint` (ESLint with TypeScript rules)
- **Test**: `npm run test` (Vitest for unit tests)
- **Single test**: `npx vitest run src/path/to/test.ts`
- **Dev server**: `npm run dev` (Vite dev server on port 8081)
- **Seed DB**: `npm run seed` (Populate local Supabase with demo data)

## Code Style Guidelines
- **Language**: TypeScript with relaxed strictness (noImplicitAny: false, strictNullChecks: false)
- **Imports**: React/hooks first, external libraries, then internal with `@/` alias
- **Naming**: camelCase for variables/functions, PascalCase for components, kebab-case for files
- **Formatting**: Single quotes, no semicolons, 2-space indentation
- **Types**: Use Supabase generated types, define interfaces for complex objects
- **Error Handling**: try-catch blocks, log errors in dev mode, return error states
- **Async**: Prefer async/await over promises, handle loading/error states in hooks
- **Styling**: Tailwind CSS with shadcn/ui components, custom theme variables
- **State**: React hooks and contexts for global state, avoid prop drilling
- **Components**: Functional components with TypeScript, use Lucide icons
- **Accessibility**: Include ARIA labels, semantic HTML, keyboard navigation