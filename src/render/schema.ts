import { SITE } from "../config";
import { SERVICES } from "../content";
import { whatsappLink } from "../lib/whatsapp";

export const ORG_ID = `${SITE.origin}/#empresa`;

/**
 * A empresa em JSON-LD. O @type é uma palavra só ("Organization"): leitores de dados estruturados
 * e agentes nem sempre entendem uma lista de tipos. O ramo de atuação vai em additionalType.
 */
export const ORGANIZATION = {
  "@type": "Organization",
  "@id": ORG_ID,
  additionalType: "https://schema.org/ProfessionalService",
  name: SITE.name,
  legalName: SITE.name,
  url: `${SITE.origin}/`,
  logo: `${SITE.origin}/img/logo-d.svg`,
  image: `${SITE.origin}/img/projetos/site-devup.webp`,
  slogan: SITE.slogan,
  description: SITE.description,
  telephone: SITE.phoneSchema,
  taxID: SITE.cnpj,
  address: { "@type": "PostalAddress", addressRegion: "PA", addressCountry: "BR" },
  areaServed: [
    { "@type": "City", name: "Canaã dos Carajás" },
    { "@type": "City", name: "Parauapebas" },
    { "@type": "Country", name: "Brasil" },
  ],
  knowsAbout: SERVICES.map((s) => s.title),
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    telephone: SITE.phoneSchema,
    url: whatsappLink(),
    availableLanguage: "pt-BR",
    areaServed: "BR",
  },
  sameAs: [SITE.instagram],
} as const;

/** Página que descreve a empresa (Sobre, Contato): o nó da empresa vai junto no mesmo grafo. */
export function pageGraph(type: "AboutPage" | "ContactPage", path: string, name: string): unknown {
  return {
    "@context": "https://schema.org",
    "@graph": [
      ORGANIZATION,
      {
        "@type": type,
        "@id": `${SITE.origin}${path}#pagina`,
        url: `${SITE.origin}${path}`,
        name,
        inLanguage: "pt-BR",
        about: { "@id": ORG_ID },
        isPartOf: { "@id": `${SITE.origin}/#site` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${SITE.origin}/` },
          { "@type": "ListItem", position: 2, name, item: `${SITE.origin}${path}` },
        ],
      },
    ],
  };
}
