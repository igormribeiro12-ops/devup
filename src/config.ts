/** Dados fixos do site. Mude aqui e todas as páginas acompanham. */
export const SITE = {
  name: "DevUp",
  cnpj: "69.571.320/0001-06",
  origin: "https://devupsolutions.com.br",
  slogan: "Do zero ao digital.",
  description: "Sistemas web sob medida, inteligência artificial, automação de processos, cibersegurança e criação de sites para empresas e entidades públicas.",
  whatsappNumber: "5594991067008",
  whatsappDisplay: "+55 94 99106-7008",
  phoneSchema: "+55-94-99106-7008",
  instagram: "https://www.instagram.com/devupsolutions_/",
  /** Painel interno dos funcionários (sistema da DevUp). */
  staffPanel: "https://sistema.devupsolutions.com.br/login",
  defaultQuote: "Olá, gostaria de um orçamento",
  year: 2026,
} as const;

export type SiteConfig = typeof SITE;
