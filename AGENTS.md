## Application rules
- Use TanStack file routes with a shared root shell; keep page-specific metadata in each content route because routing and SSR are managed by the template.
- Keep workshop pricing, validation, and demo result semantics in the shared workshop module so registration and payment use one consistent source.
- This is a static demonstration: retain registration only in tab-scoped session storage, never imply submissions or demo payments are real, and never mark a demo as paid; real payments require verified server-side confirmation.
- Keep design tokens and responsive brand styles in the global stylesheet and use the shared Button variants for interactive controls to preserve consistent theming.
