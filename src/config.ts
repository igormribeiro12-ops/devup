/** Dados fixos do site. Mude aqui e todas as páginas acompanham. */
export const SITE = {
  name: "DevUp",
  origin: "https://devup-ivory.vercel.app",
  slogan: "Do zero ao digital.",
  description: "Sites, sistemas web e automações sob medida para empresas.",
  whatsappNumber: "5594991067008",
  whatsappDisplay: "+55 94 99106-7008",
  phoneSchema: "+55-94-99106-7008",
  instagram: "https://www.instagram.com/devupsolutions_/",
  defaultQuote: "Olá, gostaria de um orçamento",
  year: 2026,
} as const;

export type SiteConfig = typeof SITE;
