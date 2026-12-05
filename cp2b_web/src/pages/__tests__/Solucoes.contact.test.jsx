import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, fireEvent, within } from '@testing-library/react';

// O modo de movimento é controlado daqui: jsdom não tem preferência de sistema.
const motion = vi.hoisted(() => ({ reduce: false }));
vi.mock('framer-motion', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, useReducedMotion: () => motion.reduce };
});

import { renderWithProviders } from '../../test/utils';
import Solucoes from '../Solucoes';

const hero = () => document.querySelector('.page-hero');

beforeEach(() => {
  motion.reduce = false;
  localStorage.removeItem('cp2b_lang');
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  delete Element.prototype.scrollIntoView;
  localStorage.removeItem('cp2b_lang');
});

describe('Infraestrutura e Soluções — contato no topo', () => {
  it('puts the 3 entry points inside the hero, before the TRL ruler', () => {
    renderWithProviders(<Solucoes />);
    const nav = within(hero()).getByRole('navigation', { name: 'Contato' });
    expect(nav).toHaveTextContent('Tem um desafio em biogás ou bioprodutos? Fale com o CP2b.');

    expect(within(nav).getByRole('link', { name: /Fale conosco/ })).toHaveAttribute('href', '/contato');
    expect(within(nav).getByRole('link', { name: /administrativo@cp2b\.unicamp\.br/ }))
      .toHaveAttribute('href', 'mailto:administrativo@cp2b.unicamp.br');
    expect(within(nav).getByRole('link', { name: /Como funciona a parceria \(6 passos\)/ }))
      .toHaveAttribute('href', '#como-comecar');

    // O bloco vem antes da régua (que continua sobreposta ao hero).
    const ruler = document.querySelector('.lab-map');
    expect(nav.compareDocumentPosition(ruler) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(hero()).toHaveClass('page-hero--overlap');
  });

  it('speaks English too', () => {
    localStorage.setItem('cp2b_lang', 'en');
    renderWithProviders(<Solucoes />);
    const nav = within(hero()).getByRole('navigation', { name: 'Contact' });
    expect(nav).toHaveTextContent('Have a challenge in biogas or bioproducts? Talk to CP2b.');
    expect(within(nav).getByRole('link', { name: /Contact us/ })).toHaveAttribute('href', '/contato');
    expect(within(nav).getByRole('link', { name: /administrativo@cp2b\.unicamp\.br/ }))
      .toHaveAttribute('href', 'mailto:administrativo@cp2b.unicamp.br');
    expect(within(nav).getByRole('link', { name: /How the partnership works \(6 steps\)/ })).toBeInTheDocument();
  });

  it('"Como funciona" scrolls smoothly to the funnel and moves focus there', () => {
    renderWithProviders(<Solucoes />);
    const funnel = document.getElementById('como-comecar');
    expect(funnel).toHaveAttribute('aria-labelledby', 'como-comecar-title');
    expect(document.getElementById('como-comecar-title')).toHaveTextContent('Por Onde Começar');

    fireEvent.click(screen.getByRole('link', { name: /Como funciona a parceria/ }));
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'smooth' });
    expect(funnel).toHaveFocus();
  });

  it('jumps without animation under reduced motion', () => {
    motion.reduce = true;
    renderWithProviders(<Solucoes />);
    fireEvent.click(screen.getByRole('link', { name: /Como funciona a parceria/ }));
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'auto' });
    expect(document.getElementById('como-comecar')).toHaveFocus();
  });

  it('makes no response-time promise and keeps the closing CTA', () => {
    renderWithProviders(<Solucoes />);
    expect(document.body).not.toHaveTextContent(/Resposta em até/i);
    expect(screen.getByRole('heading', { level: 2, name: 'Tem um desafio em biogás ou bioprodutos?' })).toBeInTheDocument();
  });
});
