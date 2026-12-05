// Portfólio integrado de serviços analíticos, consultorias e projetos de P&D
// do CP2b ("Como podemos ajudar"), derivado de "Análise da infraestrutura
// laboratorial do CP2b_final.docx".
//
// Cada item liga aos laboratórios responsáveis na ficha de /solucoes (?lab=),
// ou ao Eixo 8 em /eixos para LESP e LABSOS. "Atlas do Biogás" é texto sem
// link até haver rota própria.

import { laboratories } from './generated/laboratories.js';

// O número de laboratórios do texto de abertura vem dos dados, para não
// desatualizar quando a rede crescer.
const nLabs = laboratories.length;

export const solutionsPortfolio = {
  intro: {
    pt: {
      eyebrow: 'Esteira integrada de TRL',
      title: 'Como podemos ajudar',
      subtitle:
        'O portfólio do CP2b funciona como uma esteira integrada, com portões de decisão, que distingue o TRL da tecnologia do cliente do método analítico usado.',
      lead:
        `Articulando ${nLabs} laboratórios entre UNICAMP, UNIFAL e USP, o CP2b cobre com segurança do TRL 2 ao TRL 5 (com extensão condicional ao TRL 6 na planta piloto), mitigando o risco tecnológico na travessia do "Vale da Morte" da inovação e reduzindo custos de transação para empresas e órgãos públicos.`,
      trlLabel: 'Faixa de maturidade',
      labsLabel: 'Unidades envolvidas',
      networkEyebrow: 'Competência essencial da rede',
      networkTitle: 'Por que a rede laboratorial do CP2b é difícil de replicar',
      capabilitiesLabel: 'Quatro capacidades componentes',
    },
    en: {
      eyebrow: 'Integrated TRL pipeline',
      title: 'How we can help',
      subtitle:
        'The CP2b portfolio works as an integrated pipeline with decision gates, separating the readiness level of the partner’s technology from the analytical method applied.',
      lead:
        `Connecting ${nLabs} laboratories across UNICAMP, UNIFAL, and USP, CP2b reliably spans TRL 2 to TRL 5 (with conditional extension to TRL 6 at the pilot plant), lowering technological risk across the innovation "Valley of Death" and reducing transaction costs for companies and public agencies.`,
      trlLabel: 'Readiness gate',
      labsLabel: 'Participating units',
      networkEyebrow: 'Network core competency',
      networkTitle: 'What makes the CP2b laboratory network hard to replicate',
      capabilitiesLabel: 'Four component capabilities',
    },
  },
  groups: [
    {
      id: 'analiticos',
      letter: 'A',
      accent: 'green',
      icon: 'bi-eyedropper',
      badge: { pt: 'Qualquer TRL', en: 'Any TRL' },
      pt: {
        title: 'Serviços analíticos e de caracterização',
        summary: 'Porta de entrada comercial para qualificar substratos e destravar projetos maiores.',
      },
      en: {
        title: 'Analytical and characterization services',
        summary: 'Commercial entry point to qualify feedstocks and unlock larger collaborative projects.',
      },
      items: [
        {
          code: 'S1',
          pt: {
            title: 'Caracterização de Biomassa e Resíduos',
            description: 'Teores de celulose, hemicelulose, lignina, cinzas, frações orgânicas/inorgânicas e TOC.',
          },
          en: {
            title: 'Biomass and Waste Characterization',
            description: 'Cellulose, hemicellulose, lignin, ash, organic/inorganic fractions, and TOC profiling.',
          },
          trl: null,
          chips: [
            { label: 'CP2b Lab', to: '/solucoes?lab=cp2b-lab#laboratorios' },
            { label: 'LAERSIU', to: '/solucoes?lab=laersiu#laboratorios' },
            { label: 'CEMARA', to: '/solucoes?lab=cemara#laboratorios' },
          ],
        },
        {
          code: 'S2',
          pt: {
            title: 'Cromatografia de Bioprodutos – HPLC',
            description: 'Quantificação de açúcares, ácidos orgânicos, AGVs, álcoois e metabólitos.',
          },
          en: {
            title: 'Bioproduct Chromatography – HPLC',
            description: 'Quantification of sugars, organic acids, VFAs, alcohols, and secondary metabolites.',
          },
          trl: null,
          chips: [
            { label: 'CEMARA', to: '/solucoes?lab=cemara#laboratorios' },
            { label: 'CP2b Lab', to: '/solucoes?lab=cp2b-lab#laboratorios' },
            { label: 'PPBIOEN', to: '/solucoes?lab=ppbioen#laboratorios' },
          ],
        },
        {
          code: 'S3',
          pt: {
            title: 'Composição de Biogás – GC',
            description: 'Análise de CH₄, CO₂, H₂S e bio-hidrogênio.',
          },
          en: {
            title: 'Biogas Composition – GC',
            description: 'Analysis of CH₄, CO₂, H₂S, and biohydrogen.',
          },
          trl: null,
          chips: [
            { label: 'CP2b Lab', to: '/solucoes?lab=cp2b-lab#laboratorios' },
            { label: 'PPBIOEN', to: '/solucoes?lab=ppbioen#laboratorios' },
            {
              label: 'LAERSIU',
              to: '/solucoes?lab=laersiu#laboratorios',
              note: { pt: 'em breve', en: 'coming soon' },
              muted: true,
            },
          ],
        },
        {
          code: 'S4',
          pt: {
            title: 'Identificação Molecular de Microrganismos',
            description: 'PCR, sequenciamento e rastreamento de cepas e consórcios microbianos.',
          },
          en: {
            title: 'Molecular Identification of Microorganisms',
            description: 'PCR, sequencing, and tracking of microbial strains and consortia.',
          },
          trl: null,
          chips: [
            { label: 'CEMARA', to: '/solucoes?lab=cemara#laboratorios' },
          ],
        },
        {
          code: 'S5',
          pt: {
            title: 'Controle de Qualidade Físico-Químico',
            description: 'Pureza, estabilidade e composição de matérias-primas e bioprodutos.',
          },
          en: {
            title: 'Physicochemical Quality Control',
            description: 'Purity, stability, and composition testing for feedstocks and bioproducts.',
          },
          trl: null,
          chips: [
            { label: 'CEMARA', to: '/solucoes?lab=cemara#laboratorios' },
            { label: 'LAERSIU', to: '/solucoes?lab=laersiu#laboratorios' },
          ],
        },
      ],
    },
    {
      id: 'consultorias',
      letter: 'B',
      accent: 'blue',
      icon: 'bi-clipboard2-pulse',
      badge: null,
      pt: {
        title: 'Consultorias e diagnósticos especializados',
        summary: 'Diagnósticos técnicos, otimização operacional e avaliação regulatória para decisões de investimento.',
      },
      en: {
        title: 'Specialized consulting and diagnostics',
        summary: 'Technical diagnostics, process optimization, and regulatory guidance for informed decisions.',
      },
      items: [
        {
          code: 'C1',
          pt: {
            title: 'Potencial de Metano (BMP) e Pré-Viabilidade',
            description: 'Ensaio BMP padronizado, caracterização e leitura territorial da oferta de resíduo para decisão de investimento.',
          },
          en: {
            title: 'Methane Potential (BMP) and Pre-Feasibility',
            description: 'Standardized BMP assay, feedstock characterization, and territorial supply mapping for investment decisions.',
          },
          trl: { pt: 'TRL 2–3 → decisão', en: 'TRL 2–3 → decision' },
          chips: [
            { label: 'PPBIOEN', to: '/solucoes?lab=ppbioen#laboratorios' },
            { label: 'CP2b Lab', to: '/solucoes?lab=cp2b-lab#laboratorios' },
            { label: 'Atlas do Biogás', to: null, muted: true },
          ],
        },
        {
          code: 'C2',
          pt: {
            title: 'Diagnóstico e Estabilização de Biodigestores',
            description: 'Investigação de acidificação ou queda de rendimento via análise química/microbiana e reprodução em bancada.',
          },
          en: {
            title: 'Biodigester Diagnostics and Stabilization',
            description: 'Root-cause investigation of acidification or yield drops via chemical/microbial analysis and bench replication.',
          },
          trl: {
            pt: 'Planta em operação (TRL 8–9) → plano de correção',
            en: 'Operating plant (TRL 8–9) → corrective plan',
          },
          chips: [
            { label: 'PPBIOEN', to: '/solucoes?lab=ppbioen#laboratorios' },
            { label: 'CP2b Lab', to: '/solucoes?lab=cp2b-lab#laboratorios' },
            { label: 'CEMARA', to: '/solucoes?lab=cemara#laboratorios' },
          ],
        },
        {
          code: 'C3',
          pt: {
            title: 'Otimização de Parâmetros de Processo',
            description: 'Estudo cinético e ajuste de pH, temperatura, agitação, aeração e carga.',
          },
          en: {
            title: 'Process Parameter Optimization',
            description: 'Kinetic assessment and tuning of pH, temperature, agitation, aeration, and loading rate.',
          },
          trl: { pt: 'TRL 3 → 4 ou plantas em operação', en: 'TRL 3 → 4 or operating plants' },
          chips: [
            { label: 'CP2b Lab', to: '/solucoes?lab=cp2b-lab#laboratorios' },
            { label: 'LAERSIU', to: '/solucoes?lab=laersiu#laboratorios' },
          ],
        },
        {
          code: 'C4',
          pt: {
            title: 'Políticas Públicas, Regulação e Sustentabilidade Organizacional',
            description: 'Desenho e avaliação de políticas para biogás/resíduos e estratégias ESG.',
          },
          en: {
            title: 'Public Policy, Regulation and Organizational Sustainability',
            description: 'Design and evaluation of biogas and waste policies alongside organizational ESG strategies.',
          },
          trl: { pt: 'TRL 7–9 (difusão setorial)', en: 'TRL 7–9 (sector adoption)' },
          chips: [
            { label: 'LESP', to: '/eixos?eixo=8#explorar-eixos' },
            { label: 'LABSOS', to: '/eixos?eixo=8#explorar-eixos' },
          ],
        },
      ],
    },
    {
      id: 'projetos',
      letter: 'C',
      accent: 'orange',
      icon: 'bi-graph-up-arrow',
      badge: null,
      pt: {
        title: 'Projetos de P&D conjunta e escalonamento',
        summary: 'Co-desenvolvimento tecnológico da descoberta ao escalonamento em planta piloto.',
      },
      en: {
        title: 'Joint R&D and scale-up projects',
        summary: 'Collaborative technology development from discovery through pilot-plant scale-up.',
      },
      items: [
        {
          code: 'P1',
          pt: {
            title: 'Descoberta de Rotas e Microrganismos',
            description: 'Triagem de alta resolução, elucidação de vias metabólicas e geração de patentes.',
          },
          en: {
            title: 'Pathway and Microorganism Discovery',
            description: 'High-resolution screening, metabolic pathway elucidation, and patent generation.',
          },
          trl: { pt: 'TRL 1–2 → 3', en: 'TRL 1–2 → 3' },
          chips: [
            { label: 'CEMARA', to: '/solucoes?lab=cemara#laboratorios' },
            {
              label: 'LPB',
              to: '/solucoes?lab=lpb#laboratorios',
              note: { pt: 'coautoria', en: 'co-authorship' },
            },
          ],
        },
        {
          code: 'P2',
          pt: {
            title: 'Prova de Conceito e Validação Integrada – Turnkey de Bancada',
            description: 'Desenvolvimento ponta a ponta, do resíduo ao produto quantificado em reatores de 1–10 L.',
          },
          en: {
            title: 'Proof of Concept and Integrated Validation – Bench Turnkey',
            description: 'End-to-end bench development from feedstock to quantified product in 1–10 L bioreactors.',
          },
          trl: { pt: 'TRL 3 → 4', en: 'TRL 3 → 4' },
          chips: [
            { label: 'CP2b Lab', to: '/solucoes?lab=cp2b-lab#laboratorios' },
            { label: 'LAERSIU', to: '/solucoes?lab=laersiu#laboratorios' },
            { label: 'CEMARA', to: '/solucoes?lab=cemara#laboratorios' },
          ],
        },
        {
          code: 'P3',
          pt: {
            title: 'Escalonamento em Planta Piloto',
            description: 'Validação hidrodinâmica, transferência de massa e estabilidade operacional em escala piloto.',
          },
          en: {
            title: 'Pilot-Plant Scale-Up',
            description: 'Hydrodynamic validation, mass transfer assessment, and operational stability at pilot scale.',
          },
          trl: { pt: 'TRL 4 → 5 (6 condicional)', en: 'TRL 4 → 5 (6 conditional)' },
          chips: [
            { label: 'PPBIOEN', to: '/solucoes?lab=ppbioen#laboratorios' },
            { label: 'CP2b Lab', to: '/solucoes?lab=cp2b-lab#laboratorios' },
          ],
        },
        {
          code: 'P4',
          pt: {
            title: 'Inóculos e Aditivos Customizados',
            description: 'Formulação e teste de consórcios microbianos para biodigestão rápida e estável.',
          },
          en: {
            title: 'Custom Inocula and Bio-Additives',
            description: 'Formulation and testing of tailored microbial consortia for faster, more stable digestion.',
          },
          trl: { pt: 'TRL 3 → 5', en: 'TRL 3 → 5' },
          chips: [
            { label: 'CEMARA', to: '/solucoes?lab=cemara#laboratorios' },
            { label: 'CP2b Lab', to: '/solucoes?lab=cp2b-lab#laboratorios' },
            { label: 'PPBIOEN', to: '/solucoes?lab=ppbioen#laboratorios' },
          ],
        },
        {
          code: 'P5',
          pt: {
            title: 'Novas Plataformas – Carboxilatos e Biopolímeros',
            description: 'Valoração de efluentes para diversificação de mercado além do biogás.',
          },
          en: {
            title: 'New Platforms – Carboxylates and Biopolymers',
            description: 'Wastewater valorization to diversify revenue streams beyond biogas.',
          },
          trl: { pt: 'TRL 2 → 4', en: 'TRL 2 → 4' },
          chips: [
            {
              label: 'LPB',
              to: '/solucoes?lab=lpb#laboratorios',
              note: { pt: 'pesquisa de base', en: 'foundational R&D' },
            },
            { label: 'CP2b Lab', to: '/solucoes?lab=cp2b-lab#laboratorios' },
          ],
        },
      ],
    },
  ],
  networkCompetency: {
    criteria: {
      pt: [
        {
          title: 'Valor percebido pelo cliente',
          text: 'Entrega rotas tecnológicas validadas, dados de rendimento e mitigação de risco de escala sem que a empresa precise imobilizar capital em P&D interno.',
        },
        {
          title: 'Difícil imitação',
          text: 'Exige a integração de equipes multidisciplinares, capital intensivo e rotinas colaborativas consolidadas entre três universidades públicas.',
        },
        {
          title: 'Acesso a múltiplos mercados',
          text: 'Atende simultaneamente aos setores de biogás/biometano, sucroenergético, saneamento ambiental, agropecuária, química verde e indústria de alimentos.',
        },
      ],
      en: [
        {
          title: 'Perceived customer value',
          text: 'Delivers validated technological routes, yield data, and scale-up risk mitigation without requiring companies to tie up capital in internal R&D.',
        },
        {
          title: 'Hard to imitate',
          text: 'Combines multidisciplinary teams, specialized capital equipment, and established collaborative routines across three public universities.',
        },
        {
          title: 'Access to multiple markets',
          text: 'Simultaneously serves biogas/biomethane, sugarcane-energy, environmental sanitation, agribusiness, green chemistry, and food industry sectors.',
        },
      ],
    },
    capabilities: {
      pt: [
        'Ecologia microbiana e biologia molecular de consórcios anaeróbios',
        'Engenharia de reatores e escalonamento (scale-up)',
        'Analítica de precisão em bioprocessos',
        'Inteligência territorial, regulatória e organizacional',
      ],
      en: [
        'Microbial ecology and molecular biology of anaerobic consortia',
        'Reactor engineering and process scale-up',
        'High-precision bioprocess analytics',
        'Territorial, regulatory, and organizational intelligence',
      ],
    },
  },
};
