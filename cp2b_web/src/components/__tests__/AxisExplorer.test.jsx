import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../test/utils';
import AxisExplorer from '../AxisExplorer';

beforeEach(() => {
  window.history.pushState({}, '', '/eixos');
});

afterEach(() => {
  window.history.pushState({}, '', '/');
});

const labels = {
  axis: 'EIXO', sdgsTitle: 'ODS relacionados', activities: 'Atividades', axesNav: 'Eixos temáticos',
  noDetails: 'Detalhamento em preparação.', readMore: 'Ler mais', readLess: 'Ler menos',
  showAll: 'Ver todos os', showLess: 'Mostrar menos',
  distinctiveTitle: 'Competência distintiva', areaPrefix: 'Área de atuação:',
};

const longText = 'Descrição longa do projeto. '.repeat(20);
const axes = [
  {
    id: '1',
    title: 'Eixo 1 – Inventário',
    content: `Mapeia cadeias agroindustriais.
      ODS: 7, 11, 13 e 15.`,
    sdgs: [7, 11],
  },
  {
    // Eixo 4: nenhum laboratório da planilha atende este eixo; quando passado
    // sem competências (competenciesById={}), o painel mostra "em preparação".
    id: '4',
    title: 'Eixo 4 – Avaliação Integrada',
    content: 'Pesquisa fundamental. Este eixo contribui para os Objetivos de Desenvolvimento Sustentável: 2, 6, 7 e 9.',
    sdgs: [2],
  },
];
const detailsById = {
  1: [
    { id: 'projetos', items: Array.from({ length: 9 }, (_, i) => ({ title: `Projeto ${i + 1}`, description: i === 0 ? longText : 'Curta.' })) },
    { id: 'equipe', items: [{ person: 'Alguém' }] },
  ],
  4: [],
};

const renderSynthetic = () => renderWithProviders(
  <AxisExplorer axes={axes} detailsById={detailsById} competenciesById={{}} language="pt" labels={labels} />
);

describe('AxisExplorer', () => {
  it('drops the SDG sentence from the axis text, since the SDGs show as icons', () => {
    renderSynthetic();
    const text = document.querySelector('.axx-head__text');
    expect(text).toHaveTextContent('Mapeia cadeias agroindustriais.');
    expect(text).not.toHaveTextContent(/ODS/);
    expect(screen.getAllByAltText(/^ODS \d+$/)).toHaveLength(2);
  });

  it('hides the team branch and lists the first items with a "see all" toggle', async () => {
    const user = userEvent.setup();
    renderSynthetic();
    expect([...document.querySelectorAll('.axx-branch')].map((b) => b.textContent)).toEqual(['Projetos9']);
    expect(document.querySelectorAll('.axx-row')).toHaveLength(8);

    await user.click(screen.getByRole('button', { name: /Ver todos os 9 projetos/ }));
    expect(document.querySelectorAll('.axx-row')).toHaveLength(9);
  });

  it('opens one row at a time in place', async () => {
    const user = userEvent.setup();
    renderSynthetic();
    const [first, second] = screen.getAllByRole('button', { name: /^Projeto [12]$/ });
    expect(document.querySelector('.axx-row__body')).toBeNull();

    await user.click(first);
    expect(first).toHaveAttribute('aria-expanded', 'true');
    expect(document.querySelector('.axx-row__body')).toHaveTextContent('Descrição longa do projeto.');

    await user.click(second);
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(document.querySelectorAll('.axx-row__body')).toHaveLength(1);
  });

  it('moves to the next axis from the pager', async () => {
    const user = userEvent.setup();
    renderSynthetic();
    await user.click(screen.getByRole('button', { name: /EIXO 04/ }));
    expect(document.querySelector('.axx-tab.is-active')).toHaveTextContent('Avaliação Integrada');
    expect(document.querySelector('.axx-head__text')).toHaveTextContent('Pesquisa fundamental.');
    expect(document.querySelector('.axx-head__text')).not.toHaveTextContent(/Objetivos/);
    expect(screen.getByText('Detalhamento em preparação.')).toBeInTheDocument();
  });

  it('loads axis competencies and distinctive statement from axisCompetencies in PT and EN', async () => {
    const user = userEvent.setup();
    const { rerender } = renderWithProviders(
      <AxisExplorer axes={axes} detailsById={detailsById} language="pt" labels={labels} />
    );

    expect([...document.querySelectorAll('.axx-branch')].map((b) => b.textContent)).toEqual([
      'Competências7',
      'Projetos9',
    ]);
    const compBtn = screen.getByRole('button', { name: /Integração de bases heterogêneas de dados territoriais/ });
    expect(compBtn).toBeInTheDocument();
    await user.click(compBtn);
    expect(document.querySelector('.axx-row__body')).toHaveTextContent(/Área de atuação:/);

    const quotePt = document.querySelector('.axx-head__distinctive');
    expect(quotePt).toHaveTextContent('Competência distintiva');
    expect(quotePt).toHaveTextContent(/Transformar dados territoriais, produtivos e energéticos heterogêneos/);

    rerender(
      <AxisExplorer
        axes={axes}
        detailsById={detailsById}
        language="en"
        labels={{ ...labels, distinctiveTitle: 'Distinctive competency', areaPrefix: 'Area:' }}
      />
    );
    expect(screen.getByRole('button', { name: /Integration of heterogeneous territorial datasets/ })).toBeInTheDocument();
    const quoteEn = document.querySelector('.axx-head__distinctive');
    expect(quoteEn).toHaveTextContent('Distinctive competency');
    expect(quoteEn).toHaveTextContent(/Transform heterogeneous territorial, productive, and energy datasets/);
  });

  it('shows LPB under Axis 2 and LAERSIU under Axis 5 with revised TRL tags and links to /solucoes', () => {
    const bioAxes = [
      { id: '2', title: 'Eixo 2 – Ciência e Tecnologia de Base', content: '', sdgs: [] },
      { id: '5', title: 'Eixo 5 – Inovação em Bioprodutos', content: '', sdgs: [] },
    ];
    window.history.pushState({}, '', '/eixos?eixo=2&ramo=infra');
    const { unmount } = renderWithProviders(
      <AxisExplorer axes={bioAxes} detailsById={{}} language="pt" labels={labels} />
    );
    const lpbLink = screen.getByRole('link', { name: /Laboratório de Processos Biológicos/ });
    expect(lpbLink).toHaveAttribute('href', '/solucoes?lab=lpb');
    expect(lpbLink).toHaveTextContent('TRL 2–3');
    unmount();

    window.history.pushState({}, '', '/eixos?eixo=5&ramo=infra');
    renderWithProviders(
      <AxisExplorer axes={bioAxes} detailsById={{}} language="pt" labels={labels} />
    );
    const laersiuLink = screen.getByRole('link', { name: /Laboratório Analítico e Experimental de Resíduos Sólidos/ });
    expect(laersiuLink).toHaveAttribute('href', '/solucoes?lab=laersiu');
    expect(laersiuLink).toHaveTextContent('TRL 3–4');
  });

  it('lists LaSPE inline under Axis 5 (no /solucoes link) with the "TRL em levantamento" tag', async () => {
    const user = userEvent.setup();
    const axis5 = [{ id: '5', title: 'Eixo 5 – Inovação em Bioprodutos', content: '', sdgs: [] }];
    window.history.pushState({}, '', '/eixos?eixo=5&ramo=infra');
    const { unmount } = renderWithProviders(
      <AxisExplorer axes={axis5} detailsById={{}} competenciesById={{}} language="pt" labels={labels} />
    );
    expect(document.querySelector('a[href="/solucoes?lab=laspe"]')).toBeNull();
    const laspe = screen.getByRole('button', { name: /Laboratório de Engenharia de Separação e Purificação/ });
    expect(laspe).toHaveTextContent('LaSPE');
    expect(laspe).toHaveTextContent('Poli/USP · Luis Alberto Follegatti Romero');
    expect(laspe).toHaveTextContent('TRL em levantamento');
    await user.click(laspe);
    const body = document.querySelector('.axx-row__body');
    expect(body).toHaveTextContent(/upgrading do biogás a biometano/);
    expect(body).toHaveTextContent('Purificação de biogás · Separação líquido-líquido');
    const site = within(body).getByRole('link', { name: /Site do laboratório/ });
    expect(site).toHaveAttribute('href', 'https://follegatti.wixsite.com/laspe');
    expect(site).toHaveAttribute('rel', expect.stringContaining('noopener'));
    // LAERSIU, no mesmo eixo, continua levando à ficha em /solucoes.
    expect(screen.getByRole('link', { name: /Laboratório Analítico e Experimental de Resíduos Sólidos/ })).toHaveAttribute('href', '/solucoes?lab=laersiu');
    unmount();

    renderWithProviders(
      <AxisExplorer axes={axis5} detailsById={{}} competenciesById={{}} language="en" labels={labels} />
    );
    const laspeEn = screen.getByRole('button', { name: /Laboratory of Separation and Purification Engineering/ });
    expect(laspeEn).toHaveTextContent('TRL being assessed');
  });

  it('lists the Axis 8 public policy labs (LESP, LABSOS) under Infrastructure, with their mission', async () => {
    const user = userEvent.setup();
    const axis8 = [{ id: '8', title: 'Eixo 8 – Políticas Públicas e Inovação Regulatória', content: '', sdgs: [] }];
    renderWithProviders(
      <AxisExplorer axes={axis8} detailsById={{}} competenciesById={{}} language="pt" labels={labels} />
    );

    expect([...document.querySelectorAll('.axx-branch')].map((b) => b.textContent)).toEqual(['Infraestrutura2']);
    const lesp = screen.getByRole('button', { name: /Laboratório de Estudos do Setor Público/ });
    await user.click(lesp);
    expect(document.querySelector('.axx-row__body')).toHaveTextContent(/Produzir, divulgar e aplicar conhecimento/);
    expect(document.querySelector('.axx-row__body')).toHaveTextContent('Estudos, eventos e parcerias com atores do setor público');
  });
});
