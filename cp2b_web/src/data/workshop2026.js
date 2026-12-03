// Conteúdo da página /eventos/workshop-anual-2026 — II Workshop Anual CP2b.
//
// Fonte: programação oficial do II Workshop Anual (dez/2026), o
// template de slides dos eixos e o formulário de inscrição no Google Forms.
// Evento interno: coordenadores, pesquisadores, bolsistas e alunos dos eixos.
//
// Os arquivos para download são cópias sem metadados de edição e com a grafia
// da marca corrigida (CP2b); os arquivos originais traziam no título
// "III Workshop – 10/12/2027". O template de curso é o mesmo de /capacitacao.
import { courseTemplate } from './capacitacao.js';

export const WORKSHOP_SLUG = 'workshop-anual-2026';
export const WORKSHOP_ROUTE = `/eventos/${WORKSHOP_SLUG}`;

const VENUE_NAME = 'Auditório Jorge Tápia do Instituto de Economia (IE) / UNICAMP';
const VENUE_STREET = 'R. Pitágoras, 353 – Cidade Universitária';
const VENUE_CITY = 'Campinas – SP, 13083-857';
const VENUE_FULL = `${VENUE_NAME} - R. Pitágoras, 353 - Cidade Universitária, Campinas - SP, 13083-857`;

export const workshop2026 = {
  slug: WORKSHOP_SLUG,
  route: WORKSHOP_ROUTE,
  startDate: '2026-12-10T09:00:00-03:00',
  endDate: '2026-12-10T17:00:00-03:00',
  registrationUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSeyZR9AKNSEsPk76yi-rrHd-oEs1WYAJ8jW5Ukgg3LfYoO4pQ/viewform',
  googleCalendarUrl:
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    `&text=${encodeURIComponent('II Workshop Anual CP2b')}` +
    '&dates=20261210T090000/20261210T170000' +
    '&ctz=America/Sao_Paulo' +
    `&location=${encodeURIComponent(VENUE_FULL)}` +
    `&details=${encodeURIComponent(`Evento interno do CP2b. Programação e templates: https://cp2b.unicamp.br${WORKSHOP_ROUTE}`)}`,
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    'Instituto de Economia da Unicamp, R. Pitágoras, 353 - Cidade Universitária, Campinas - SP, 13083-857',
  )}`,
  contactEmail: 'diretoria@cp2b.unicamp.br',
  // Foto do I Workshop Anual (02/12/2025): a equipe no auditório. WebP para a
  // página e o card; JPEG 1200x630 para as prévias de link (o WhatsApp não
  // mostra og:image em WebP de forma confiável). Ambas sem EXIF.
  coverImage: '/assets/workshop-2026/workshop-2025-capa.webp',
  coverSize: { width: 1600, height: 1067 },
  ogImage: '/assets/workshop-2026/workshop-2025-og.jpg',
  venue: { name: VENUE_NAME, street: VENUE_STREET, city: VENUE_CITY, postalCode: '13083-857' },
  downloads: {
    slides: {
      href: '/assets/workshop-2026/template-apresentacao-ii-workshop-cp2b-2026.pptx',
      fileName: 'Template Apresentacao Eixos - II Workshop CP2b 2026.pptx',
    },
    course: courseTemplate,
    program: {
      href: '/assets/workshop-2026/programacao-ii-workshop-cp2b-2026.pdf',
      fileName: 'Programacao - II Workshop Anual CP2b 2026.pdf',
    },
  },
};

// Resumo no mesmo formato dos eventos da API (/api/events), para o card em
// /eventos e a lista pré-renderizada. A página tem rota própria; um evento
// cadastrado no painel com o mesmo slug é descartado em favor deste.
export const workshop2026EventSummary = {
  id: WORKSHOP_SLUG,
  slug: WORKSHOP_SLUG,
  title_pt: 'II Workshop Anual CP2b',
  title_en: '2nd CP2b Annual Workshop',
  description_pt:
    'Encontro interno dos oito eixos: avanços de 2026, Oficina de Cursos 2027/2028 e planejamento integrado do Centro.',
  description_en:
    'Internal meeting of the eight axes: 2026 progress, the 2027/2028 Course Workshop and integrated planning for the Centre.',
  event_type: 'workshop',
  location_type: 'in-person',
  is_internal: true,
  start_date: workshop2026.startDate,
  end_date: workshop2026.endDate,
  location: 'Auditório Jorge Tápia — IE / UNICAMP',
  street_address: 'R. Pitágoras, 353 - Cidade Universitária',
  postal_code: '13083-857',
  organizer: 'CP2b · NIPE/UNICAMP',
  image: workshop2026.coverImage,
  og_image: workshop2026.ogImage,
  registration_url: workshop2026.registrationUrl,
  status: 'upcoming',
};

// Programação. kind: axis (apresentação de eixo, com axisId), break, lunch,
// session (sessões sem eixo), workshop (Oficina de Cursos), closing.
const schedulePt = [
  {
    title: 'Manhã e almoço',
    items: [
      { time: '09h00 – 09h20', kind: 'axis', axisId: '0', title: 'Abertura e boas-vindas', detail: 'Coordenação Geral do CP2b: boas-vindas (5 min) + apresentação do Eixo 0 (10 min) + debate (5 min)' },
      { time: '09h20 – 09h40', kind: 'axis', axisId: '6', title: 'Educação e Capacitação para o Desenvolvimento Sustentável', detail: 'Apresentação (15 min) + Debate (5 min)' },
      {
        time: '09h40 – 10h10', kind: 'axis', axisId: '7', title: 'Difusão Científica e Comunicação',
        detail: 'Apresentação (15 min) + Participação especial (10 min) + Debate (5 min)',
        highlight: 'Participação especial: Pedro (NIPE) apresenta o jogo que desenvolveu',
      },
      { time: '10h10 – 10h30', kind: 'axis', axisId: '8', title: 'Políticas Públicas e Inovação Regulatória', detail: 'Apresentação (15 min) + Debate (5 min)' },
      { time: '10h30 – 10h40', kind: 'break', title: 'Coffee break' },
      { time: '10h40 – 11h00', kind: 'axis', axisId: '1', title: 'Inventário de Resíduos e Mapeamento de Tecnologias', detail: 'Apresentação (15 min) + Debate (5 min)' },
      { time: '11h00 – 11h20', kind: 'axis', axisId: '4', title: 'Avaliação Integrada Socioeconômica, Ambiental e Energética', detail: 'Apresentação (15 min) + Debate (5 min)' },
      { time: '11h20 – 11h40', kind: 'session', title: 'Apresentação e Discussão da Aplicação dos Recursos', detail: 'Paulo + Coordenação' },
      {
        time: '11h40 – 13h10', kind: 'lunch', title: 'Almoço no restaurante da Funcamp',
        bullets: ['Fotos no IA dos novos coordenadores de eixo (mais informações com Maria Paula, Eixo 7)'],
      },
    ],
  },
  {
    title: 'Tarde',
    items: [
      { time: '13h10 – 13h30', kind: 'axis', axisId: '2', title: 'Ciência e Tecnologia de Base', detail: 'Apresentação (15 min) + Debate (5 min)' },
      { time: '13h30 – 13h50', kind: 'axis', axisId: '3', title: 'Engenharia de Processos e Bioprocessos', detail: 'Apresentação (15 min) + Debate (5 min)' },
      { time: '13h50 – 14h10', kind: 'axis', axisId: '5', title: 'Inovação em Bioprodutos na Cadeia do Biogás', detail: 'Apresentação (15 min) + Debate (5 min)' },
      {
        time: '14h10 – 16h10', kind: 'workshop', tag: '2 horas', title: 'Oficina de Cursos CP2b',
        detail: 'Preenchimento coletivo do Template de Oferecimento de Curso – propostas para a agenda de capacitação 2027/2028 e para o II Fórum Paulista',
        steps: [
          { time: '14h10 – 14h25', text: 'Apresentação do template e da dinâmica (Coordenação + Eixo 6)' },
          { time: '14h25 – 15h40', text: 'Trabalho em grupos por eixo – preenchimento dos itens 1 a 12' },
          { time: '15h40 – 16h10', text: 'Socialização das propostas, integração entre eixos e encaminhamentos' },
        ],
      },
      { time: '16h10 – 16h20', kind: 'break', title: 'Coffee break' },
      {
        time: '16h20 – 16h50', kind: 'session', title: 'Sessão Integrada CP2b',
        bullets: ['Próximos Passos: estratégias integradas', 'Calendário de cursos CP2b 2027/28 e prazo da versão final das propostas'],
      },
      { time: '16h50 – 17h00', kind: 'closing', title: 'Encerramento' },
    ],
  },
];

const scheduleEn = [
  {
    title: 'Morning and lunch',
    items: [
      { time: '9:00 – 9:20', kind: 'axis', axisId: '0', title: 'Opening and welcome', detail: 'CP2b General Coordination: welcome (5 min) + Axis 0 presentation (10 min) + discussion (5 min)' },
      { time: '9:20 – 9:40', kind: 'axis', axisId: '6', title: 'Education and Training for Sustainable Development', detail: 'Presentation (15 min) + Discussion (5 min)' },
      {
        time: '9:40 – 10:10', kind: 'axis', axisId: '7', title: 'Scientific Dissemination and Communication',
        detail: 'Presentation (15 min) + Special guest (10 min) + Discussion (5 min)',
        highlight: 'Special guest: Pedro (NIPE) presents the game he developed',
      },
      { time: '10:10 – 10:30', kind: 'axis', axisId: '8', title: 'Public Policies and Regulatory Innovation', detail: 'Presentation (15 min) + Discussion (5 min)' },
      { time: '10:30 – 10:40', kind: 'break', title: 'Coffee break' },
      { time: '10:40 – 11:00', kind: 'axis', axisId: '1', title: 'Waste Inventory and Technology Mapping', detail: 'Presentation (15 min) + Discussion (5 min)' },
      { time: '11:00 – 11:20', kind: 'axis', axisId: '4', title: 'Integrated Socioeconomic, Environmental, and Energy Assessment', detail: 'Presentation (15 min) + Discussion (5 min)' },
      { time: '11:20 – 11:40', kind: 'session', title: 'Presentation and Discussion of Resource Allocation', detail: 'Paulo + Coordination' },
      {
        time: '11:40 – 13:10', kind: 'lunch', title: 'Lunch at the Funcamp restaurant',
        bullets: ['Photos of the new axis coordinators at IA (details from Maria Paula, Axis 7)'],
      },
    ],
  },
  {
    title: 'Afternoon',
    items: [
      { time: '13:10 – 13:30', kind: 'axis', axisId: '2', title: 'Basic Science and Technology', detail: 'Presentation (15 min) + Discussion (5 min)' },
      { time: '13:30 – 13:50', kind: 'axis', axisId: '3', title: 'Process and Bioprocess Engineering', detail: 'Presentation (15 min) + Discussion (5 min)' },
      { time: '13:50 – 14:10', kind: 'axis', axisId: '5', title: 'Bioproduct Innovation in the Biogas Chain', detail: 'Presentation (15 min) + Discussion (5 min)' },
      {
        time: '14:10 – 16:10', kind: 'workshop', tag: '2 hours', title: 'CP2b Course Workshop',
        detail: 'Teams fill in the Course Offering Template together – proposals for the 2027/2028 training agenda and the 2nd São Paulo Forum',
        steps: [
          { time: '14:10 – 14:25', text: 'Introduction to the template and the format (Coordination + Axis 6)' },
          { time: '14:25 – 15:40', text: 'Group work by axis – filling in items 1 to 12' },
          { time: '15:40 – 16:10', text: 'Sharing the proposals, cross-axis integration and next steps' },
        ],
      },
      { time: '16:10 – 16:20', kind: 'break', title: 'Coffee break' },
      {
        time: '16:20 – 16:50', kind: 'session', title: 'CP2b Integrated Session',
        bullets: ['Next steps: integrated strategies', 'CP2b 2027/28 course calendar and deadline for the final proposals'],
      },
      { time: '16:50 – 17:00', kind: 'closing', title: 'Closing' },
    ],
  },
];

export const workshop2026Content = {
  pt: {
    seoName: 'II Workshop Anual CP2b',
    hero: {
      back: 'Eventos',
      internalTag: 'Evento interno',
      meta: ['10 de dezembro de 2026', '09h00 – 17h00', 'Presencial, sem transmissão online'],
      title: 'II Workshop Anual CP2b',
      subtitle:
        'Os avanços do segundo ano dos oito eixos temáticos, a Oficina de Cursos para a agenda de capacitação 2027/2028 e o planejamento integrado do Centro.',
      scheduleCta: 'Ver programação',
      templatesCta: 'Materiais do encontro',
    },
    photo: {
      alt: 'Pesquisadores e alunos do CP2b sentados no auditório, assistindo a uma apresentação no I Workshop Anual',
      caption: 'I Workshop Anual do CP2b (2025) · UNICAMP',
    },
    notice: {
      title: 'Inscrição para toda a equipe dos eixos',
      text:
        'O workshop é um encontro interno, exclusivo para coordenadores, pesquisadores, bolsistas e alunos vinculados aos eixos do CP2b. Todos devem preencher o formulário de inscrição: é por ele que dimensionamos o coffee break e reservamos as mesas do almoço no restaurante da Funcamp.',
      inPerson: 'Evento presencial: não haverá transmissão online.',
      button: 'Preencher o formulário de inscrição',
    },
    objective: {
      title: 'Objetivo do workshop',
      paragraphs: [
        'O Workshop Anual reúne o CP2b para apresentar e discutir os principais avanços de cada um dos oito eixos temáticos em 2026, segundo ano de execução do Centro, em consonância com os compromissos assumidos junto à FAPESP e aos parceiros institucionais e empresariais.',
        'As apresentações subsidiam a elaboração do Relatório Anual à FAPESP. À tarde, a Oficina de Cursos CP2b constrói coletivamente as propostas de cursos para a agenda de capacitação 2027/2028 e para o II Fórum Paulista, e a Sessão Integrada consolida as estratégias do Centro para 2027.',
      ],
    },
    schedule: {
      title: 'Programação',
      lead: 'Quinta-feira, 10 de dezembro de 2026 · 09h00 – 17h00',
      blocks: schedulePt,
      axisLabel: 'Eixo',
    },
    materials: {
      title: 'Materiais do encontro',
      lead: 'Cada eixo prepara sua apresentação no template padronizado. O template de curso é a base da Oficina de Cursos da tarde.',
      languageNote: '',
      items: {
        slides: {
          title: 'Template de Apresentação dos Eixos',
          use: 'Para a apresentação de cada eixo, de manhã e à tarde',
          meta: ['PowerPoint', '.pptx', '6 slides + 1 extra'],
          button: 'Baixar template de slides',
        },
        course: {
          title: 'Template de Oferecimento de Curso',
          use: 'Para a Oficina de Cursos, das 14h10 às 16h10',
          meta: ['Word', '.docx', '13 seções'],
          button: 'Baixar template de curso',
          guideLink: 'Ver orientações e curso-modelo em Cursos e Capacitação',
        },
        program: {
          title: 'Programação do II Workshop',
          use: 'A programação completa em uma página, para imprimir',
          meta: ['PDF', '1 página'],
          button: 'Baixar programação',
        },
      },
      questions: 'Dúvidas sobre as apresentações ou os templates:',
    },
    slides: {
      title: 'Estrutura das apresentações',
      lead: 'O template padronizado tem seis slides e um slide extra. Siga a ordem para que as apresentações dos eixos possam ser comparadas e reaproveitadas no Relatório Anual.',
      items: [
        { label: 'Slide 1', title: 'Título e Coordenação', text: 'Nome oficial do eixo temático, coordenação (coordenador e coordenador adjunto) e instituições envolvidas, quando aplicável.' },
        { label: 'Slide 2', title: 'Recursos Humanos e Estrutura', text: 'Bolsistas vinculados (TT, IC, M, D, PD, outros: nome, instituição, título do plano, vínculo com o eixo), pesquisadores colaboradores e infraestrutura ou equipamentos utilizados ou adquiridos (nome, finalidade, status de instalação).' },
        { label: 'Slide 3', title: 'Visão Geral do Eixo', text: 'Resumo dos objetivos e do escopo no segundo ano de execução, relevância para o CP2b e para os compromissos com a FAPESP, desafios abordados e justificativa da abordagem.' },
        { label: 'Slide 4', title: 'Atividades Realizadas', text: 'Principais atividades técnicas, científicas, institucionais e educacionais; projetos, experimentos, oficinas, workshops e interações com parceiros, com o status: concluído ou em andamento.' },
        { label: 'Slide 5', title: 'Resultados e Entregas', text: 'Entregas formais (relatórios, protótipos, diagnósticos, painéis, sistemas, ferramentas) e publicações, obrigatórias: artigos, livros e capítulos no padrão FAPESP (completo, aceito, submetido ou em elaboração), com título, autores e vínculo institucional.' },
        { label: 'Slide 6', title: 'Sinergias e Próximos Passos', text: 'Interações com outros eixos (projetos integrados, dados compartilhados, coautorias, ações conjuntas), conexão com parceiros externos e plano para 2027: entregas previstas, ajustes planejados e desafios esperados.' },
        { label: 'Extra', title: 'Ideia de Curso do Eixo', text: 'Título provisório e público-alvo do curso proposto para 2027/28, modalidade (presencial, online ou híbrido), carga horária estimada, possíveis parceiros e eixos envolvidos. É o insumo para a Oficina de Cursos.', extra: true },
      ],
    },
    aside: {
      title: 'Resumo do evento',
      dateLabel: 'Data',
      date: 'Quinta-feira, 10 de dezembro de 2026',
      timeLabel: 'Horário',
      time: '09h00 – 17h00',
      formatLabel: 'Formato',
      format: 'Presencial (sem transmissão online)',
      audienceLabel: 'Público',
      audience: 'Evento interno: equipe, pesquisadores e alunos do CP2b',
      venueLabel: 'Local',
      map: 'Abrir no mapa',
      organizerLabel: 'Organização',
      organizer: 'CP2b · NIPE/UNICAMP',
      register: 'Inscrever-se (Google Forms)',
      calendar: 'Adicionar à agenda do Google',
      newTab: '(abre em nova aba)',
    },
  },
  en: {
    seoName: '2nd CP2b Annual Workshop',
    hero: {
      back: 'Events',
      internalTag: 'Internal event',
      meta: ['December 10, 2026', '9:00 – 17:00 (Brasília time)', 'In person, no online streaming'],
      title: '2nd CP2b Annual Workshop',
      subtitle:
        "Second-year progress of the eight thematic axes, the Course Workshop for the 2027/2028 training agenda and the Centre's integrated planning.",
      scheduleCta: 'See the schedule',
      templatesCta: 'Workshop materials',
    },
    photo: {
      alt: 'CP2b researchers and students seated in the auditorium, watching a presentation at the 1st Annual Workshop',
      caption: '1st CP2b Annual Workshop (2025) · UNICAMP',
    },
    notice: {
      title: 'Registration for every axis team member',
      text:
        'The workshop is an internal meeting, open only to coordinators, researchers, grant holders and students linked to the CP2b axes. Everyone must fill in the registration form: we use it to plan the coffee breaks and to book tables for lunch at the Funcamp restaurant.',
      inPerson: 'In-person event: there will be no online streaming.',
      button: 'Fill in the registration form',
    },
    objective: {
      title: 'Purpose of the workshop',
      paragraphs: [
        "The Annual Workshop brings CP2b together to present and discuss the main progress of each of the eight thematic axes in 2026, the Centre's second year, in line with its commitments to FAPESP and to its institutional and business partners.",
        "The presentations feed into the Annual Report to FAPESP. In the afternoon, the CP2b Course Workshop jointly builds course proposals for the 2027/2028 training agenda and the 2nd São Paulo Forum, and the Integrated Session consolidates the Centre's strategies for 2027.",
      ],
    },
    schedule: {
      title: 'Schedule',
      lead: 'Thursday, December 10, 2026 · 9:00 – 17:00 (Brasília time)',
      blocks: scheduleEn,
      axisLabel: 'Axis',
    },
    materials: {
      title: 'Workshop materials',
      lead: 'Each axis prepares its presentation using the standard template. The course template is the basis of the afternoon Course Workshop.',
      languageNote: 'The templates and the schedule are in Portuguese.',
      items: {
        slides: {
          title: 'Axis Presentation Template',
          use: "For each axis's presentation, morning and afternoon",
          meta: ['PowerPoint', '.pptx', '6 slides + 1 extra'],
          button: 'Download slide template',
        },
        course: {
          title: 'Course Offering Template',
          use: 'For the Course Workshop, 14:10 to 16:10',
          meta: ['Word', '.docx', '13 sections'],
          button: 'Download course template',
          guideLink: 'See guidance and the model course in Courses and Training',
        },
        program: {
          title: '2nd Workshop schedule',
          use: 'The full schedule on one page, for printing',
          meta: ['PDF', '1 page'],
          button: 'Download schedule',
        },
      },
      questions: 'Questions about the presentations or the templates:',
    },
    slides: {
      title: 'Presentation structure',
      lead: 'The standard template has six slides plus one extra slide. Follow the order so that the axis presentations can be compared and reused in the Annual Report.',
      items: [
        { label: 'Slide 1', title: 'Title and Coordination', text: 'Official name of the thematic axis, coordination (coordinator and deputy coordinator) and institutions involved, where applicable.' },
        { label: 'Slide 2', title: 'People and Infrastructure', text: 'Linked grant holders (TT, IC, MSc, PhD, postdoc, others: name, institution, project title, link to the axis), collaborating researchers and infrastructure or equipment used or acquired (name, purpose, installation status).' },
        { label: 'Slide 3', title: 'Axis Overview', text: 'Summary of objectives and scope in the second year, relevance to CP2b and to the FAPESP commitments, challenges addressed and the rationale for the approach.' },
        { label: 'Slide 4', title: 'Activities', text: 'Main technical, scientific, institutional and educational activities; projects, experiments, workshops and partner interactions, each marked completed or ongoing.' },
        { label: 'Slide 5', title: 'Results and Deliverables', text: 'Formal deliverables (reports, prototypes, assessments, dashboards, systems, tools) and publications, which are mandatory: papers, books and chapters in the FAPESP format (published, accepted, submitted or in preparation), with title, authors and affiliation.' },
        { label: 'Slide 6', title: 'Synergies and Next Steps', text: 'Interactions with other axes (joint projects, shared data, co-authorship, joint actions), links with external partners and the plan for 2027: expected deliverables, planned adjustments and anticipated challenges.' },
        { label: 'Extra', title: "The Axis's Course Idea", text: 'Working title and target audience of the course proposed for 2027/28, format (in person, online or hybrid), estimated workload, possible partners and axes involved. It is the input for the Course Workshop.', extra: true },
      ],
    },
    aside: {
      title: 'Event summary',
      dateLabel: 'Date',
      date: 'Thursday, December 10, 2026',
      timeLabel: 'Time',
      time: '9:00 – 17:00 (Brasília time)',
      formatLabel: 'Format',
      format: 'In person (no online streaming)',
      audienceLabel: 'Audience',
      audience: 'Internal event: CP2b team, researchers and students',
      venueLabel: 'Venue',
      map: 'Open in maps',
      organizerLabel: 'Organizer',
      organizer: 'CP2b · NIPE/UNICAMP',
      register: 'Register (Google Forms)',
      calendar: 'Add to Google Calendar',
      newTab: '(opens in a new tab)',
    },
  },
};
