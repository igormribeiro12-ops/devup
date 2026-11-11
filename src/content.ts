/** Todo o texto do site. Para editar o conteúdo, mexa só aqui. */

export interface Service {
  id: string;
  title: string;
  summary: string;
  includes: readonly string[];
  /** Texto curto usado na lista da abertura. */
  shortLabel: string;
}

export interface Problem {
  question: string;
  today: string;
  approach: string;
  result: string;
}

export interface Step {
  title: string;
  text: string;
}

export interface Project {
  name: string;
  category: string;
  kind: "proprio" | "conceito";
  summary: string;
  image: { src: string; alt: string };
  technologies: readonly string[];
  features?: readonly string[];
  featured?: boolean;
}

export interface Faq {
  question: string;
  answer: string;
}

export const HERO = {
  title: "Sites, sistemas e automações para empresas que querem trabalhar melhor.",
  lede:
    "A DevUp transforma necessidades do seu negócio em ferramentas digitais: do site que apresenta a empresa " +
    "ao sistema que organiza a operação. Você fala direto com quem desenvolve.",
} as const;

export const SERVICES: readonly Service[] = [
  {
    id: "servico-sites",
    title: "Sites institucionais",
    shortLabel: "Sites institucionais e landing pages",
    summary: "Um site rápido e bem estruturado para apresentar a empresa, ser encontrado no Google e gerar contatos.",
    includes: ["Sites institucionais", "Landing pages", "Sites personalizados"],
  },
  {
    id: "servico-sistemas",
    title: "Sistemas web",
    shortLabel: "Sistemas web e painéis",
    summary: "Sistemas feitos para a rotina da sua empresa, acessíveis no navegador, com controle de quem vê o quê.",
    includes: ["Sistemas sob medida", "Painéis administrativos", "Áreas restritas"],
  },
  {
    id: "servico-automacao",
    title: "Automação de processos",
    shortLabel: "Automação e integrações",
    summary: "Menos tarefas manuais: dados que fluem sozinhos entre formulários, planilhas, sistemas e avisos.",
    includes: ["Fluxos automáticos", "Integrações com APIs", "Notificações"],
  },
  {
    id: "servico-sob-medida",
    title: "Sob medida e manutenção",
    shortLabel: "Soluções sob medida e manutenção",
    summary: "Ferramentas específicas para necessidades que não cabem em um produto pronto, e evolução depois da entrega.",
    includes: ["Soluções sob medida", "Manutenção", "Evolução contínua"],
  },
];

export const PROBLEMS: readonly Problem[] = [
  {
    question: "Sua empresa perde tempo com processos manuais?",
    today: "Tarefas repetitivas, retrabalho e informações digitadas várias vezes.",
    approach: "Mapeamos o processo, definimos o que pode ser automatizado e construímos as integrações.",
    result: "Um fluxo automático, mais rápido e com menos erros.",
  },
  {
    question: "Seus clientes não encontram sua empresa na internet?",
    today: "Pouca visibilidade e nenhum lugar oficial para apresentar a empresa.",
    approach: "Entendemos seu público, planejamos o conteúdo e criamos um site rápido e otimizado para buscadores.",
    result: "Uma presença digital profissional que gera contatos.",
  },
  {
    question: "Informações espalhadas em planilhas e mensagens?",
    today: "Dados em lugares diferentes, difíceis de encontrar e de acompanhar.",
    approach: "Levantamos quem precisa de quais informações e desenvolvemos um sistema com telas, permissões e relatórios.",
    result: "Tudo centralizado em um só lugar, acessível de qualquer dispositivo.",
  },
  {
    question: "Suas ferramentas não conversam entre si?",
    today: "Sistemas isolados que obrigam a copiar dados de um lugar para outro.",
    approach: "Avaliamos as ferramentas e APIs disponíveis e implementamos integrações seguras e monitoradas.",
    result: "Ferramentas conectadas, com dados sincronizados automaticamente.",
  },
];

export const STEPS: readonly Step[] = [
  { title: "Conversa", text: "Entendemos o seu negócio e o que você precisa resolver." },
  { title: "Planejamento", text: "Definimos funcionalidades, estrutura, tecnologia, prazo e investimento." },
  { title: "Desenvolvimento", text: "Construímos a solução com entregas parciais para você acompanhar." },
  { title: "Entrega", text: "Publicamos, testamos com você e fazemos os ajustes finais." },
  { title: "Evolução", text: "Quando necessário, seguimos com manutenção e melhorias." },
];

export const PROJECTS: readonly Project[] = [
  {
    name: "Site DevUp",
    category: "Site institucional",
    kind: "proprio",
    featured: true,
    summary: "Este site: apresentação institucional com foco em clareza, desempenho e contato rápido.",
    image: { src: "/img/projetos/site-devup.webp", alt: "Tela do site da DevUp com título, botões e painel ilustrativo" },
    features: [
      "Formulário que monta a mensagem no WhatsApp",
      "SEO técnico e dados estruturados",
      "Cabeçalhos de segurança, CSP estrita e Trusted Types",
      "Layout responsivo e acessível",
    ],
    technologies: ["TypeScript", "Vite", "CSS"],
  },
  {
    name: "Landing page de captação",
    category: "Landing page",
    kind: "conceito",
    summary: "Página única para apresentar uma oferta e transformar visitantes em contatos qualificados.",
    image: { src: "/img/projetos/landing-page.webp", alt: "Conceito de landing page com título em destaque, botão de ação e formulário" },
    technologies: ["Next.js", "React", "Tailwind CSS"],
  },
  {
    name: "Painel de gestão operacional",
    category: "Sistema web",
    kind: "conceito",
    summary: "Sistema para centralizar pedidos, clientes e status de atendimento em um único painel.",
    image: { src: "/img/projetos/painel-gestao.webp", alt: "Conceito de painel administrativo com menu lateral, indicadores, gráfico e lista" },
    technologies: ["Next.js", "TypeScript", "Node.js", "PostgreSQL"],
  },
  {
    name: "Fluxo de atendimento automatizado",
    category: "Automação",
    kind: "conceito",
    summary: "Recebe solicitações, organiza os dados e avisa a equipe responsável automaticamente.",
    image: { src: "/img/projetos/fluxo-automacao.webp", alt: "Conceito de fluxo de automação com blocos conectados: formulário, regras, registro e notificação" },
    technologies: ["Node.js", "APIs REST", "Webhooks"],
  },
  {
    name: "Agenda online de serviços",
    category: "Solução digital",
    kind: "conceito",
    summary: "Agendamento para empresas de serviços, com horários disponíveis e confirmação automática.",
    image: { src: "/img/projetos/agenda-online.webp", alt: "Conceito de aplicação de agendamento com calendário, horários e botão de confirmação" },
    technologies: ["React", "TypeScript", "Node.js"],
  },
];

export const FAQ: readonly Faq[] = [
  {
    question: "Quanto custa um site?",
    answer: "Depende da estrutura, das funcionalidades e da complexidade. Depois de uma conversa rápida, enviamos uma proposta com escopo e valor definidos.",
  },
  { question: "Vocês fazem sites personalizados?", answer: "Sim. Cada projeto é desenvolvido de acordo com as necessidades da empresa, sem modelos prontos." },
  { question: "Vocês desenvolvem sistemas?", answer: "Sim. Desenvolvemos sistemas web, painéis administrativos e soluções personalizadas." },
  { question: "Fazem manutenção depois da entrega?", answer: "Sim. Oferecemos manutenção e evolução contínua conforme a necessidade do projeto." },
  {
    question: "Atendem empresas de qualquer segmento?",
    answer: "Atendemos diferentes tipos de empresa. Avaliamos cada projeto para ver se conseguimos entregar o que ele precisa.",
  },
  { question: "Posso começar com um site e depois criar um sistema?", answer: "Sim. A solução pode crescer junto com a empresa, em etapas." },
];

export const NEXT_STEPS: readonly { title: string; text: string }[] = [
  { title: "Você envia a solicitação", text: "com as informações principais." },
  { title: "A DevUp entra em contato", text: "para entender melhor a necessidade." },
  { title: "Você recebe a proposta", text: "com escopo e investimento." },
];
