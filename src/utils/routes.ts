export interface Route {
  label: string;
  href: Record<'en' | 'fr', string>;
  // Where the link is shown: the main menu or the footer.
  placement: 'nav' | 'footer';
}

export const Routes: Route[] = [
  { label: 'home', href: { en: '/', fr: '/fr' }, placement: 'nav' },
  { label: 'about', href: { en: '/about', fr: '/a-propos' }, placement: 'nav' },
  { label: "projects", href: { en: "/projects", fr: "/projets" }, placement: 'nav' },
  { label: "articles", href: { en: "/articles", fr: "/articles" }, placement: 'nav' },
  { label: "ai-tools", href: { en: "/ai-tools", fr: "/outils-ia" }, placement: 'nav' },
  { label: "contact", href: { en: "/contact", fr: "/contact" }, placement: 'nav' },
  { label: "privacy-policy", href: { en: "/privacy-policy", fr: "/politique-de-confidentialite" }, placement: 'footer' },
];

export const navRoutes = Routes.filter((route) => route.placement === 'nav');
export const footerRoutes = Routes.filter((route) => route.placement === 'footer');

// Prefixes the language to a route path, with the trailing slash the static export uses.
export function localizedHref(route: Route, lang: 'en' | 'fr'): string {
  const path = route.href[lang];
  const full = path.startsWith(`/${lang}`) ? path : path === '/' ? `/${lang}` : `/${lang}${path}`;
  return `${full}/`;
}
