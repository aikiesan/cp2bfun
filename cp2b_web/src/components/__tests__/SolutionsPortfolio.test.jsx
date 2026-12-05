import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../test/utils';
import SolutionsPortfolio from '../SolutionsPortfolio';

const ALL_CODES = ['S1', 'S2', 'S3', 'S4', 'S5', 'C1', 'C2', 'C3', 'C4', 'P1', 'P2', 'P3', 'P4', 'P5'];

describe('SolutionsPortfolio ("Como podemos ajudar")', () => {
  it('renders the 3 groups and all 14 S/C/P items in Portuguese, with CH₄, CO₂, H₂S in S3', () => {
    renderWithProviders(<SolutionsPortfolio language="pt" />);
    expect(screen.getByRole('heading', { name: 'Como podemos ajudar' })).toBeInTheDocument();

    const groups = document.querySelectorAll('.sol-port__col');
    expect(groups).toHaveLength(3);

    const codes = [...document.querySelectorAll('.sol-port__code')].map((el) => el.textContent);
    expect(codes).toEqual(ALL_CODES);

    // S3 chemical formulas preserved
    expect(document.body.textContent).toContain('CH₄, CO₂, H₂S');
    // Network competency criteria + 4 capabilities
    expect(document.querySelectorAll('.sol-port__criteria li')).toHaveLength(3);
    expect(document.querySelectorAll('.sol-port__cap-list li')).toHaveLength(4);
  });

  it('renders all 3 groups and all 14 items in English', () => {
    renderWithProviders(<SolutionsPortfolio language="en" />);
    expect(screen.getByRole('heading', { name: 'How we can help' })).toBeInTheDocument();
    expect(document.querySelectorAll('.sol-port__col')).toHaveLength(3);
    expect([...document.querySelectorAll('.sol-port__code')].map((el) => el.textContent)).toEqual(ALL_CODES);
    expect(screen.getByText('Any TRL')).toBeInTheDocument();
  });

  it('says the network articulates 8 laboratories, in pt and en', () => {
    const { unmount } = renderWithProviders(<SolutionsPortfolio language="pt" />);
    expect(document.body).toHaveTextContent('Articulando 8 laboratórios entre UNICAMP, UNIFAL e USP');
    unmount();
    renderWithProviders(<SolutionsPortfolio language="en" />);
    expect(document.body).toHaveTextContent('Connecting 8 laboratories across UNICAMP, UNIFAL, and USP');
  });

  it('links lab chips to /solucoes?lab= (and LESP/LABSOS to /eixos?eixo=8) while Atlas do Biogás is plain text', () => {
    renderWithProviders(<SolutionsPortfolio language="pt" />);
    const labLinks = [...document.querySelectorAll('a.sol-port__chip')].map((a) => a.getAttribute('href'));
    expect(labLinks.some((h) => h === '/solucoes?lab=cemara#laboratorios')).toBe(true);
    expect(labLinks.some((h) => h === '/solucoes?lab=lpb#laboratorios')).toBe(true);
    expect(labLinks.some((h) => h === '/solucoes?lab=cp2b-lab#laboratorios')).toBe(true);
    expect(labLinks.some((h) => h === '/solucoes?lab=laersiu#laboratorios')).toBe(true);
    expect(labLinks.some((h) => h === '/solucoes?lab=ppbioen#laboratorios')).toBe(true);
    expect(labLinks.filter((h) => h === '/eixos?eixo=8#explorar-eixos')).toHaveLength(2);

    const atlas = screen.getByText('Atlas do Biogás');
    expect(atlas.tagName).toBe('SPAN');
    expect(atlas.closest('a')).toBeNull();
  });
});
