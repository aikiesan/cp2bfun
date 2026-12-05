import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, within } from '@testing-library/react';

// jsdom não tem layout nem rolagem: "na tela" e a preferência de movimento
// vêm daqui.
const motion = vi.hoisted(() => ({ inView: false, reduce: false }));
vi.mock('framer-motion', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useInView: () => motion.inView,
    useReducedMotion: () => motion.reduce,
  };
});

import { renderWithProviders } from '../../test/utils';
import LabInfrastructure, { labsAtTrl, trlPhases } from '../LabInfrastructure';
import { laboratories } from '../../data/generated/laboratories';

// O estado de entrada fica na seção da régua (o painel sobre o hero).
const ruler = () => document.querySelector('.lab-map');

// Dá caixa de layout aos elementos, que é o que arma a entrada.
const giveLayout = () =>
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
    top: 0, bottom: 300, left: 0, right: 900, width: 900, height: 300, x: 0, y: 0,
  });

beforeEach(() => {
  motion.inView = false;
  motion.reduce = false;
  window.history.pushState({}, '', '/solucoes');
});

afterEach(() => {
  vi.restoreAllMocks();
  window.history.pushState({}, '', '/');
});

describe('LabInfrastructure — régua de TRL', () => {
  it('is simply there without layout (tests, crawlers): no reveal state at all', () => {
    renderWithProviders(<LabInfrastructure language="pt" />);
    expect(ruler()).not.toHaveAttribute('data-reveal');
  });

  it('holds its start pose below the fold and plays once it scrolls into view', () => {
    giveLayout();
    const { rerender } = renderWithProviders(<LabInfrastructure language="pt" />);
    expect(ruler()).toHaveAttribute('data-reveal', 'armed');

    motion.inView = true;
    rerender(<LabInfrastructure language="pt" />);
    expect(ruler()).toHaveAttribute('data-reveal', 'shown');
  });

  it('never arms under reduced motion', () => {
    motion.reduce = true;
    giveLayout();
    renderWithProviders(<LabInfrastructure language="pt" />);
    expect(ruler()).not.toHaveAttribute('data-reveal');
  });

  it('orders the 5 bioprocess rows, so the bars grow one laboratory after another', () => {
    renderWithProviders(<LabInfrastructure language="pt" />);
    const rows = [...document.querySelectorAll('.lab-trl__row')];
    expect(rows).toHaveLength(5);
    rows.forEach((row, i) => expect(row.style.getPropertyValue('--i')).toBe(String(i)));

    const railTabs = [...document.querySelectorAll('.lab-rail__tab')];
    expect(railTabs).toHaveLength(5);
    expect(railTabs.map((t) => t.querySelector('.lab-rail__acr').textContent)).toEqual([
      'CEMARA',
      'LPB',
      'CP2b Lab',
      'LAERSIU',
      'PPBIOEN',
    ]);
  });

  it('renders dashed extensions for CP2b Lab (5) and PPBIOEN (6), and omits focus for LPB and LAERSIU', () => {
    renderWithProviders(<LabInfrastructure language="pt" />);
    const rows = [...document.querySelectorAll('.lab-trl__row')];
    const rowByAcr = Object.fromEntries(
      rows.map((r) => [r.querySelector('.lab-trl__acr').textContent, r])
    );

    // PPBIOEN: TRL 4–5 com extensão condicional em 6 e foco em 5
    const ppExt = rowByAcr.PPBIOEN.querySelector('.lab-trl__ext');
    expect(ppExt).not.toBeNull();
    expect(ppExt.style.gridColumn).toBe('6 / 7');
    expect(ppExt).toHaveAttribute('title', 'condicional');
    expect(rowByAcr.PPBIOEN.querySelector('.lab-trl__focus')).not.toBeNull();
    expect(rowByAcr.PPBIOEN).toHaveAttribute('aria-label', 'PPBIOEN: TRL 4–5, condicional até 6, foco TRL 5');

    // CP2b Lab: TRL 3–4 tangenciando 5 e foco em 4
    const cp2bExt = rowByAcr['CP2b Lab'].querySelector('.lab-trl__ext');
    expect(cp2bExt).not.toBeNull();
    expect(cp2bExt.style.gridColumn).toBe('5 / 6');
    expect(cp2bExt).toHaveAttribute('title', 'tangencia');

    // LPB e LAERSIU: sem marcador de foco
    expect(rowByAcr.LPB.querySelector('.lab-trl__focus')).toBeNull();
    expect(rowByAcr.LAERSIU.querySelector('.lab-trl__focus')).toBeNull();
  });

  it('shows LPB research-only note, CP2b contact and TRL note without a services button', () => {
    window.history.pushState({}, '', '/solucoes?lab=lpb&aba=maturidade');
    renderWithProviders(<LabInfrastructure language="pt" onShowServices={vi.fn()} />);
    const panel = document.getElementById('lab-panel');
    expect(panel).toHaveTextContent('Lucas Tadeu Fuess');
    expect(panel.querySelector('.lab-services-link')).toBeNull();
    expect(panel.querySelector('.lab-services-note')).toHaveTextContent(
      /sem prestação direta de serviços rotineiros terceirizados/i
    );
    expect(panel).toHaveTextContent(/escala de bancada, com mínima simulação/i);
  });

  it('hides empty tabs for LAERSIU and falls back when ?aba= points to a hidden tab', () => {
    window.history.pushState({}, '', '/solucoes?lab=laersiu&aba=competencia');
    renderWithProviders(<LabInfrastructure language="pt" />);
    const seg = document.querySelector('.lab-seg');
    const tabBtns = within(seg).getAllByRole('button');
    expect(tabBtns.map((b) => b.textContent)).toEqual(['Maturidade']);
    expect(tabBtns[0]).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Prova de conceito analítica\/experimental/i)).toBeInTheDocument();
  });

  it('keeps the three phase bands exactly where they were', () => {
    renderWithProviders(<LabInfrastructure language="pt" />);
    const phases = [...document.querySelectorAll('.lab-trl__phase')];
    expect(phases.map((p) => p.querySelector('.lab-trl__phase-range').textContent)).toEqual(['TRL 1–3', 'TRL 4–6', 'TRL 7–9']);
    expect(phases.map((p) => p.style.gridColumn)).toEqual(['1 / 4', '4 / 7', '7 / 10']);
    expect(phases.map((p) => p.querySelector('.lab-trl__phase-name').textContent)).toEqual(trlPhases('pt').map((p) => p.name));
  });

  it('keeps the phase bands through a change of language, so their entrance does not play again', () => {
    const { rerender } = renderWithProviders(<LabInfrastructure language="pt" />);
    const before = [...document.querySelectorAll('.lab-trl__phase')];

    rerender(<LabInfrastructure language="en" />);
    const after = [...document.querySelectorAll('.lab-trl__phase')];
    // The same elements, renamed in place: a remounted band would run its
    // lab-fade again.
    after.forEach((band, i) => expect(band).toBe(before[i]));
    expect(after.map((p) => p.querySelector('.lab-trl__phase-name').textContent)).toEqual(trlPhases('en').map((p) => p.name));
  });
});

describe('LabInfrastructure — outros laboratórios da rede', () => {
  const block = () => document.getElementById('outros-laboratorios');
  const cardOf = (acr) => [...block().querySelectorAll('.lab-other')]
    .find((c) => c.querySelector('.lab-other__acr').textContent === acr);

  it('keeps LaSPE out of the ruler and the rail, which still have 5 rows', () => {
    renderWithProviders(<LabInfrastructure language="pt" />);
    expect(document.querySelectorAll('.lab-trl__row')).toHaveLength(5);
    expect(document.querySelectorAll('.lab-rail__tab')).toHaveLength(5);
    expect(document.querySelector('.lab-map')).not.toHaveTextContent('LaSPE');
    expect(document.getElementById('laboratorios')).not.toHaveTextContent('LaSPE');
  });

  it('renders 3 cards (LaSPE, LESP, LABSOS) under "Outros laboratórios da rede"', () => {
    renderWithProviders(<LabInfrastructure language="pt" />);
    expect(within(block()).getByRole('heading', { level: 2, name: 'Outros laboratórios da rede' })).toBeInTheDocument();
    expect([...block().querySelectorAll('.lab-other__acr')].map((e) => e.textContent)).toEqual(['LaSPE', 'LESP', 'LABSOS']);
  });

  it('shows LaSPE with the pending badge, research lines, axis 5 and an external site link', () => {
    renderWithProviders(<LabInfrastructure language="pt" />);
    const laspe = cardOf('LaSPE');
    expect(laspe).toHaveTextContent('Laboratório de Engenharia de Separação e Purificação');
    expect(laspe).toHaveTextContent('Poli/USP · Luis Alberto Follegatti Romero');
    expect(laspe.querySelector('.lab-other__pending')).toHaveTextContent('Dados em atualização');
    expect(laspe.querySelector('.lab-other__pending .bi-hourglass-split')).not.toBeNull();
    expect(within(laspe).getByRole('link', { name: 'Eixo 5' })).toHaveAttribute('href', '/eixos?eixo=5#explorar-eixos');
    expect([...laspe.querySelectorAll('.lab-other__lines li')]).toHaveLength(6);
    expect(laspe).toHaveTextContent('Captura de CO₂ supercrítico');
    // Sem TRL, equipamentos ou serviços inventados.
    expect(laspe).not.toHaveTextContent(/TRL/);
    const site = within(laspe).getByRole('link', { name: /Site do laboratório/ });
    expect(site).toHaveAttribute('href', 'https://follegatti.wixsite.com/laspe');
    expect(site).toHaveAttribute('target', '_blank');
    expect(site).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });

  it('links LESP and LABSOS to Axis 8 with their mission statement', () => {
    renderWithProviders(<LabInfrastructure language="pt" />);
    ['LESP', 'LABSOS'].forEach((acr) => {
      const card = cardOf(acr);
      expect(card.querySelector('.lab-other__pending')).toBeNull();
      expect(within(card).getByRole('link', { name: /Ver no Eixo 8/ })).toHaveAttribute('href', '/eixos?eixo=8&ramo=infra#explorar-eixos');
    });
    expect(cardOf('LESP')).toHaveTextContent(/Produzir, divulgar e aplicar conhecimento/);
  });

  it('speaks English: official LaSPE name, summary and badge', () => {
    renderWithProviders(<LabInfrastructure language="en" />);
    expect(within(block()).getByRole('heading', { level: 2, name: 'Other laboratories in the network' })).toBeInTheDocument();
    const laspe = cardOf('LaSPE');
    expect(laspe).toHaveTextContent('Laboratory of Separation and Purification Engineering');
    expect(laspe).toHaveTextContent(/upgrading biogas to high-quality biomethane/);
    expect(laspe.querySelector('.lab-other__pending')).toHaveTextContent('Data being updated');
    expect(within(laspe).getByRole('link', { name: /Laboratory website/ })).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(within(cardOf('LESP')).getByRole('link', { name: /See in Axis 8/ })).toBeInTheDocument();
  });
});

describe('LabInfrastructure — helpers shared with the TRL matcher', () => {
  it('finds, for each level, the bioprocess labs in range plus conditional extensions', () => {
    for (let n = 1; n <= 9; n += 1) {
      const bio = laboratories.filter((l) => l.group === 'bioprocessos');
      const inRange = bio.filter((l) => l.trl.min <= n && n <= l.trl.max).map((l) => ({ slug: l.slug, conditional: false }));
      const extended = bio
        .filter((l) => !(l.trl.min <= n && n <= l.trl.max) && l.trl.extension?.level === n)
        .map((l) => ({ slug: l.slug, conditional: true }));
      expect(labsAtTrl(n).map((l) => ({ slug: l.slug, conditional: l.conditional }))).toEqual([...inRange, ...extended]);
    }
  });

  it('never returns LaSPE (or any lab outside the TRL pipeline) at any level', () => {
    for (let n = 1; n <= 9; n += 1) {
      expect(labsAtTrl(n).map((l) => l.slug)).not.toContain('laspe');
      labsAtTrl(n).forEach((l) => expect(l.group).toBe('bioprocessos'));
    }
  });

  it('names the phases in both languages, three levels each', () => {
    expect(trlPhases('pt').map(({ from, to }) => [from, to])).toEqual([[1, 3], [4, 6], [7, 9]]);
    expect(trlPhases('en')[0].name).toBe('Concept and proof of concept');
    expect(trlPhases('pt')[0].name).toBe('Conceito e prova de conceito');
  });
});
