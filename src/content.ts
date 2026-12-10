/** Todo o texto do site. Para editar o conteúdo, mexa só aqui. */

export interface Service {
  id: string;
  title: string;
  summary: string;
  includes: readonly string[];
  /** Texto curto usado na lista da abertura. */
  shortLabel: string;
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
  features?: readonly string[];
  featured?: boolean;
  /** Link público do projeto, quando existir. Sem link, o card mostra só o contato. */
  url?: string;
}

export interface Faq {
  question: string;
  answer: string;
}

export const HERO = {
  title: "Tecnologia que move negócios.",
  lede: "Desenvolvemos soluções digitais inteligentes para transformar ideias em resultados.",
  primary: "Conheça nossas soluções",
  secondary: "Fale com a DevUp",
} as const;

/** Frases da sequência de rolagem logo depois da abertura. */
export const STORY = {
  first: "Ideias que se transformam em tecnologia.",
  second: ["Desenvolvimento.", "Automação.", "Inteligência."],
} as const;

export const ABOUT = {
  title: "Mais que tecnologia. Soluções que evoluem.",
  /** Parágrafos de "Nossa história". */
  story: [
    "A DevUp nasceu com um propósito claro: colocar tecnologia de qualidade ao alcance de empresas de todos os " +
      "tamanhos. Em vez de soluções genéricas, criamos sistemas, automações e sites sob medida, desenhados a partir " +
      "de como cada negócio realmente funciona.",
    "Hoje nossa atuação vai do desenvolvimento web à inteligência artificial e à consultoria em cibersegurança. " +
      "Mudam as ferramentas, mas o compromisso é o mesmo: transformar desafios reais em soluções que simplificam a " +
      "rotina e geram resultado.",
    "Acreditamos tanto no que construímos que usamos também. A gestão de clientes, contratos e financeiro da própria " +
      "DevUp roda em um sistema feito pela nossa equipe, com o mesmo padrão de segurança e desempenho que entregamos " +
      "a cada cliente.",
    "Aqui, você fala direto com quem desenvolve. Acompanhamos cada etapa de perto e seguimos ao seu lado depois da " +
      "entrega, evoluindo a solução conforme o negócio cresce. Do zero ao digital, junto com você.",
  ],
} as const;

export const SERVICES: readonly Service[] = [
  {
    id: "servico-sistemas",
    title: "Desenvolvimento de Sistemas",
    shortLabel: "Sistemas",
    summary: "Soluções personalizadas para otimizar processos, organizar operações e atender necessidades empresariais.",
    includes: ["Sistemas sob medida", "Painéis administrativos", "Áreas restritas"],
  },
  {
    id: "servico-ia",
    title: "Inteligência Artificial",
    shortLabel: "Inteligência artificial",
    summary: "Agentes inteligentes, assistentes virtuais e aplicações de IA para melhorar processos e experiências.",
    includes: ["Agentes inteligentes", "Assistentes virtuais", "Aplicações de IA"],
  },
  {
    id: "servico-automacao",
    title: "Automação Empresarial",
    shortLabel: "Automação",
    summary: "Integrações e fluxos automatizados para reduzir tarefas repetitivas e aumentar a eficiência.",
    includes: ["Fluxos automáticos", "Integrações com APIs", "Notificações"],
  },
  {
    id: "servico-sites",
    title: "Desenvolvimento Web",
    shortLabel: "Web",
    summary: "Sites institucionais, landing pages, plataformas e aplicações web modernas.",
    includes: ["Sites institucionais", "Landing pages", "Sites personalizados"],
  },
  {
    id: "servico-ciberseguranca",
    title: "Consultoria em Cibersegurança",
    shortLabel: "Cibersegurança",
    summary: "Avaliação de riscos e orientação para proteger sistemas, sites e dados da empresa contra ataques e vazamentos.",
    includes: ["Diagnóstico de segurança", "Proteção de dados e acessos", "Boas práticas e LGPD"],
  },
  {
    id: "servico-sob-medida",
    title: "Soluções Digitais",
    shortLabel: "Soluções digitais",
    summary: "Projetos tecnológicos personalizados para diferentes necessidades.",
    includes: ["Soluções sob medida", "Manutenção", "Evolução contínua"],
  },
];

/** Perfis da seção "Para quem". A chave é o valor de ?para= na URL. */
export type AudienceKey = "empresas" | "governo";

export interface Audience {
  key: AudienceKey;
  label: string;
}

export const AUDIENCES: readonly Audience[] = [
  { key: "empresas", label: "Empresas" },
  { key: "governo", label: "Governo e entidades públicas" },
];

export interface AudienceSolution {
  audience: AudienceKey;
  /** Ilustração ao lado do texto: desenho "pq-<icon>" em render/solution-art.ts. */
  icon: "infra" | "seguranca" | "governanca" | "contratacao" | "fiscalizacao" | "sistemas";
  title: string;
  summary: string;
  deliverables: readonly string[];
}

export const AUDIENCE_SOLUTIONS: readonly AudienceSolution[] = [
  {
    audience: "empresas",
    icon: "infra",
    title: "Infraestrutura, Virtualização e Alta Disponibilidade",
    summary:
      "Servidores consolidados em virtualização, armazenamento redundante e ambiente preparado para não parar. " +
      "Menos máquinas físicas, menos gasto com energia e manutenção e mais disponibilidade para a operação.",
    deliverables: [
      "Virtualização e consolidação de servidores (VMware, Proxmox e Hyper-V)",
      "Storage redundante e alta disponibilidade",
      "Monitoramento de servidores com Zabbix e Grafana",
      "Locação de servidores e equipamentos (HaaS)",
    ],
  },
  {
    audience: "empresas",
    icon: "seguranca",
    title: "Cibersegurança, Backup e Proteção de Dados (LGPD)",
    summary:
      "Camadas de proteção dos servidores ao computador de cada colaborador, com cópias de segurança " +
      "testadas e a empresa adequada à LGPD.",
    deliverables: [
      "Proteção de endpoints com Kaspersky",
      "Backup na regra 3-2-1 com Veeam, com testes de restauração",
      "Controle de acesso e endurecimento (hardening) de servidores",
      "Adequação à LGPD: mapeamento de dados e políticas",
    ],
  },
  {
    audience: "empresas",
    icon: "governanca",
    title: "Governança de TI e Gestão de Fornecedores",
    summary:
      "Contratos, níveis de serviço e equipamentos sob controle, para a TI deixar de depender de improviso " +
      "e de um único fornecedor.",
    deliverables: [
      "Auditoria de contratos e custos de TI",
      "Definição e acompanhamento de SLAs",
      "Homologação de hardware e padronização dos equipamentos",
      "Plano de continuidade operacional",
    ],
  },
  {
    audience: "governo",
    icon: "contratacao",
    title: "Apoio Técnico à Contratação Pública (ETP e Termo de Referência)",
    summary:
      "Especificação técnica imparcial para o órgão comprar o que realmente precisa, a preço de mercado e com " +
      "documentação que se sustenta diante dos órgãos de controle.",
    deliverables: [
      "Estudo Técnico Preliminar (ETP)",
      "Termo de Referência com especificação imparcial",
      "Pesquisa de preços fundamentada",
      "Conformidade com a Lei 14.133/2021 e os órgãos de controle",
    ],
  },
  {
    audience: "governo",
    icon: "fiscalizacao",
    title: "Fiscalização e Gestão de Contratos de TIC",
    summary:
      "Apoio técnico ao fiscal e ao gestor do contrato para medir o que foi entregue, validar os níveis de serviço " +
      "e registrar tudo de forma auditável.",
    deliverables: [
      "Medição e aceite técnico das entregas",
      "Validação de SLAs e indicadores do contrato",
      "Relatórios técnicos para o fiscal e o gestor",
      "Governança pública digital",
    ],
  },
  {
    audience: "governo",
    icon: "sistemas",
    title: "Sistemas e Portais Públicos sob Medida",
    summary:
      "Portais, sistemas de gestão e serviços digitais feitos sob medida para o órgão, com dados protegidos " +
      "e a rotina das secretarias organizada em um só lugar.",
    deliverables: [
      "Portais institucionais e de serviços ao cidadão",
      "Sistemas de gestão sob medida para secretarias",
      "Integração e automação de processos internos",
      "Segurança, backup e monitoramento dos sistemas",
    ],
  },
];

/** Tecnologias e marcas com que trabalhamos (faixa abaixo das soluções). */
export const TECHNOLOGIES: readonly string[] = [
  "VMware",
  "Proxmox VE",
  "Microsoft",
  "Debian",
  "Ubuntu Server",
  "Red Hat",
  "Rocky Linux",
  "Kaspersky",
  "Veeam",
  "Zabbix",
  "Grafana",
  "Dell",
  "Lenovo",
  "HPE",
  "Apple",
  "Linux",
  "Supabase",
  "PostgreSQL",
  "MySQL",
  "Laravel",
  "PHP",
  "JavaScript",
  "TypeScript",
  "Node.js",
  "React",
  "Next.js",
  "Tailwind CSS",
  "Bootstrap",
  "Vite",
  "Python",
  "Java",
  "n8n",
  "Docker",
  "Git",
  "GitHub",
  "Vercel",
];

export const PILLARS: readonly Step[] = [
  { title: "Estratégia", text: "Entendemos os desafios antes de desenvolver as soluções." },
  { title: "Inovação", text: "Aplicamos tecnologias modernas para criar experiências inteligentes." },
  { title: "Personalização", text: "Cada solução é pensada de acordo com as necessidades do negócio." },
  { title: "Evolução", text: "Desenvolvemos ferramentas preparadas para acompanhar o crescimento empresarial." },
];

export const IMPACT = {
  lines: ["Seu próximo nível", "começa com", "uma ideia."],
} as const;

export const CONTACT = {
  title: "Vamos construir algo novo?",
  text:
    "Tem um desafio, uma ideia ou um projeto em mente? Vamos conversar sobre como a tecnologia pode ajudar seu " +
    "negócio a evoluir.",
} as const;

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
      "Otimizado para aparecer no Google",
      "Proteção reforçada contra ataques",
      "Layout responsivo e acessível",
    ],
  },
  {
    name: "Sistema de gestão DevUp",
    category: "Sistema web",
    kind: "proprio",
    summary:
      "O sistema interno que a equipe da DevUp usa no dia a dia: clientes, contratos, financeiro e cobranças em um só lugar, com acesso por perfil.",
    image: {
      src: "/img/projetos/sistema-gestao.webp",
      alt: "Ilustração do painel do sistema de gestão da DevUp com menu de módulos, indicadores, gráfico de faturamento e mensalidades",
    },
    features: [
      "Clientes com dados sensíveis criptografados",
      "Financeiro, mensalidades e cobranças",
      "Contratos em PDF com os dados do cliente",
      "Perfis de acesso e histórico de atividades",
    ],
  },
  {
    name: "Landing page de captação",
    category: "Landing page",
    kind: "conceito",
    summary: "Página única para apresentar uma oferta e transformar visitantes em contatos qualificados.",
    image: { src: "/img/projetos/landing-page.webp", alt: "Conceito de landing page com título em destaque, botão de ação e formulário" },
  },
  {
    name: "Painel de gestão operacional",
    category: "Sistema web",
    kind: "conceito",
    summary: "Sistema para centralizar pedidos, clientes e status de atendimento em um único painel.",
    image: { src: "/img/projetos/painel-gestao.webp", alt: "Conceito de painel administrativo com menu lateral, indicadores, gráfico e lista" },
  },
  {
    name: "Fluxo de atendimento automatizado",
    category: "Automação",
    kind: "conceito",
    summary: "Recebe solicitações, organiza os dados e avisa a equipe responsável automaticamente.",
    image: { src: "/img/projetos/fluxo-automacao.webp", alt: "Conceito de fluxo de automação com blocos conectados: formulário, regras, registro e notificação" },
  },
  {
    name: "Agenda online de serviços",
    category: "Solução digital",
    kind: "conceito",
    summary: "Agendamento para empresas de serviços, com horários disponíveis e confirmação automática.",
    image: { src: "/img/projetos/agenda-online.webp", alt: "Conceito de aplicação de agendamento com calendário, horários e botão de confirmação" },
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
  { title: "Você chama no WhatsApp", text: "e conta o que precisa." },
  { title: "A DevUp entra em contato", text: "para entender melhor a necessidade." },
  { title: "Você recebe a proposta", text: "com escopo e investimento." },
];
