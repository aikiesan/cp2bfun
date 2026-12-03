import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, within } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderWithProviders } from '../../test/utils';

vi.mock('../../services/api', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

import api from '../../services/api';
import Workshop2026 from '../Workshop2026';
import Events from '../Events';
import { workshop2026, workshop2026Content } from '../../data/workshop2026';
import { courseTemplate } from '../../data/capacitacao';

const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(here, '../../../public');

const setToday = (y, m, d) => vi.setSystemTime(new Date(y, m - 1, d, 12, 0));

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  setToday(2026, 12, 3);
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe('Workshop2026 page', () => {
  it('presents the internal, in-person workshop with date, time and the full address', () => {
    renderWithProviders(<Workshop2026 />);
    expect(screen.getByRole('heading', { level: 1, name: 'II Workshop Anual CP2b' })).toBeInTheDocument();
    expect(screen.getAllByText('Evento interno').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Presencial (sem transmissão online)').length).toBeGreaterThan(0);
    expect(screen.getByText(/exclusivo para coordenadores, pesquisadores, bolsistas e alunos/)).toBeInTheDocument();
    expect(screen.getByText('Evento presencial: não haverá transmissão online.')).toBeInTheDocument();

    const aside = document.querySelector('.ws-aside');
    expect(aside).toHaveTextContent('Quinta-feira, 10 de dezembro de 2026');
    expect(aside).toHaveTextContent('09h00 – 17h00');
    expect(aside).toHaveTextContent('Auditório Jorge Tápia do Instituto de Economia (IE) / UNICAMP');
    expect(aside).toHaveTextContent('R. Pitágoras, 353 – Cidade Universitária, Campinas – SP, 13083-857');
    expect(within(aside).getByRole('link', { name: /Abrir no mapa/ })).toHaveAttribute('href', workshop2026.mapsUrl);
  });

  it('links to the Google Forms registration in a new tab', () => {
    renderWithProviders(<Workshop2026 />);
    const links = screen.getAllByRole('link', { name: /Inscrever-se|Preencher o formulário/ });
    expect(links.length).toBeGreaterThanOrEqual(2);
    links.forEach((link) => {
      expect(link).toHaveAttribute('href', workshop2026.registrationUrl);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
    expect(screen.getByRole('link', { name: /Adicionar à agenda do Google/ }).getAttribute('href'))
      .toContain('dates=20261210T090000/20261210T170000');
  });

  it('lists the whole schedule: every axis, the breaks, lunch, the Course Workshop and the closing', () => {
    renderWithProviders(<Workshop2026 />);
    const schedule = document.querySelector('#programacao');
    expect(within(schedule).getByRole('heading', { level: 3, name: 'Manhã e almoço' })).toBeInTheDocument();
    expect(within(schedule).getByRole('heading', { level: 3, name: 'Tarde' })).toBeInTheDocument();
    expect(schedule.querySelectorAll('.ws-item')).toHaveLength(16);

    const axes = [...schedule.querySelectorAll('.ws-chip--axis')].map((c) => c.textContent.trim());
    expect(axes).toEqual(['Eixo 0', 'Eixo 6', 'Eixo 7', 'Eixo 8', 'Eixo 1', 'Eixo 4', 'Eixo 2', 'Eixo 3', 'Eixo 5']);

    expect(schedule).toHaveTextContent('Participação especial: Pedro (NIPE) apresenta o jogo que desenvolveu');
    expect(schedule).toHaveTextContent('Almoço no restaurante da Funcamp');
    expect(schedule).toHaveTextContent('Maria Paula, Eixo 7');
    expect(schedule.querySelectorAll('.ws-item--break')).toHaveLength(2);

    const oficina = schedule.querySelector('.ws-item--workshop');
    expect(oficina).toHaveTextContent('14h10 – 16h10');
    expect(oficina).toHaveTextContent('Oficina de Cursos CP2b');
    expect(oficina.querySelectorAll('.ws-item__steps li')).toHaveLength(3);
    expect(schedule).toHaveTextContent('Sessão Integrada CP2b');
    expect(schedule).toHaveTextContent('16h50 – 17h00');

    const pdf = within(schedule).getByRole('link', { name: /Baixar programação/ });
    expect(pdf).toHaveAttribute('href', workshop2026.downloads.program.href);
  });

  it('offers both templates for download, and every downloadable file exists in public/', () => {
    renderWithProviders(<Workshop2026 />);
    const slides = screen.getByRole('link', { name: /Baixar template de slides/ });
    expect(slides).toHaveAttribute('href', workshop2026.downloads.slides.href);
    expect(slides).toHaveAttribute('download', workshop2026.downloads.slides.fileName);
    const course = screen.getByRole('link', { name: /Baixar template de curso/ });
    expect(course).toHaveAttribute('href', courseTemplate.href);
    expect(course).toHaveAttribute('download', courseTemplate.fileName);
    expect(screen.getByRole('link', { name: /orientações e curso-modelo/ })).toHaveAttribute('href', '/capacitacao');

    Object.values(workshop2026.downloads).forEach(({ href }) => {
      expect(fs.existsSync(path.join(publicDir, href)), href).toBe(true);
    });
  });

  // As cópias publicadas não podem levar metadados de edição nem o título
  // errado dos originais ("III Workshop – 10/12/2027").
  it('publishes the slide template without editing metadata or the wrong edition', () => {
    const file = fs.readFileSync(path.join(publicDir, workshop2026.downloads.slides.href));
    expect(file.subarray(0, 2).toString()).toBe('PK');
    expect(file.includes('ppt/presentation.xml')).toBe(true);
    expect(file.includes('customXml/')).toBe(false);
    expect(file.includes('comments')).toBe(false);
  });

  it('shows the slide structure: six slides and the extra one', () => {
    renderWithProviders(<Workshop2026 />);
    const slides = document.querySelectorAll('.ws-slide');
    expect(slides).toHaveLength(7);
    expect(slides[0]).toHaveTextContent('Título e Coordenação');
    expect(slides[4]).toHaveTextContent('Resultados e Entregas');
    expect(slides[6]).toHaveTextContent('Ideia de Curso do Eixo');
    expect(slides[6]).toHaveClass('ws-slide--extra');
  });

  it('counts down before the event and drops the countdown and registration afterwards', () => {
    const { unmount } = renderWithProviders(<Workshop2026 />);
    expect(document.querySelector('.event-countdown')).toHaveTextContent('Faltam 7 dias');
    unmount();

    setToday(2026, 12, 11);
    renderWithProviders(<Workshop2026 />);
    expect(document.querySelector('.event-countdown')).toBeNull();
    expect(screen.queryByRole('link', { name: /Inscrever-se/ })).toBeNull();
    // A programação e os templates continuam publicados.
    expect(screen.getByRole('link', { name: /Baixar template de slides/ })).toBeInTheDocument();
  });

  it('renders in English, says the templates are in Portuguese, and keeps PT and EN in step', () => {
    localStorage.setItem('cp2b_lang', 'en');
    renderWithProviders(<Workshop2026 />);
    expect(screen.getByRole('heading', { level: 1, name: '2nd CP2b Annual Workshop' })).toBeInTheDocument();
    expect(screen.getAllByText('The template is in Portuguese.')).toHaveLength(2);
    expect(document.querySelectorAll('.ws-chip--axis')[0]).toHaveTextContent('Axis 0');

    const { pt, en } = workshop2026Content;
    expect(en.schedule.blocks.map((b) => b.items.length)).toEqual(pt.schedule.blocks.map((b) => b.items.length));
    expect(en.schedule.blocks.flatMap((b) => b.items.map((i) => [i.kind, i.axisId, i.steps?.length, i.bullets?.length])))
      .toEqual(pt.schedule.blocks.flatMap((b) => b.items.map((i) => [i.kind, i.axisId, i.steps?.length, i.bullets?.length])));
    expect(en.slides.items).toHaveLength(pt.slides.items.length);
    expect(en.hero.badges).toHaveLength(pt.hero.badges.length);
  });
});

describe('Events page with the II Workshop', () => {
  it('shows the workshop card with the internal badge even when the API has no events', async () => {
    api.get.mockResolvedValueOnce({ data: [] });
    renderWithProviders(<Events />);
    const title = await screen.findByRole('link', { name: 'II Workshop Anual CP2b' });
    expect(title).toHaveAttribute('href', '/eventos/workshop-anual-2026');
    const card = title.closest('.event-card');
    expect(within(card).getByText('Evento interno')).toBeInTheDocument();
    expect(within(card).getByRole('button', { name: 'Ver detalhes' })).toHaveAttribute('href', '/eventos/workshop-anual-2026');
  });

  it('still shows the workshop when the API is down', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    api.get.mockRejectedValueOnce(new Error('offline'));
    renderWithProviders(<Events />);
    expect(await screen.findByRole('link', { name: 'II Workshop Anual CP2b' })).toBeInTheDocument();
  });

  it('does not duplicate the card when the API also returns the workshop slug', async () => {
    api.get.mockResolvedValueOnce({
      data: [
        {
          id: 99, slug: 'workshop-anual-2026', title_pt: 'II Workshop Anual CP2b', event_type: 'workshop',
          location_type: 'in-person', start_date: '2026-12-10', end_date: '2026-12-10', status: 'upcoming',
        },
      ],
    });
    renderWithProviders(<Events />);
    await screen.findAllByRole('link', { name: 'II Workshop Anual CP2b' });
    expect(document.querySelectorAll('.event-card')).toHaveLength(1);
  });
});
