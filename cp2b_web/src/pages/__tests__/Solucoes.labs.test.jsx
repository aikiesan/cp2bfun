import { describe, it, expect } from 'vitest';
import { fireEvent, within, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../../test/utils';
import Solucoes from '../Solucoes';

describe('Infraestrutura e Soluções — laboratórios e catálogo', () => {
  it('shows the 5 bioprocess labs in the ruler and rail; LESP and LABSOS are not in the lab panel', () => {
    renderWithProviders(<Solucoes />);
    expect([...document.querySelectorAll('.lab-rail__acr')].map((e) => e.textContent)).toEqual([
      'CEMARA',
      'LPB',
      'CP2b Lab',
      'LAERSIU',
      'PPBIOEN',
    ]);
    const labSection = document.getElementById('laboratorios');
    expect(within(labSection).queryByText('LESP')).toBeNull();
    expect(within(labSection).queryByText('LABSOS')).toBeNull();
  });

  it('shows 17 services across 4 labs and filters to the 2 LAERSIU services', async () => {
    renderWithProviders(<Solucoes />);
    const servicesSection = document.getElementById('servicos');
    expect(servicesSection).toHaveTextContent(/17 capacidades analíticas e operacionais distribuídas em 4 laboratórios/);

    const labFilter = within(servicesSection).getByRole('group', { name: 'Filtrar por laboratório' });
    fireEvent.click(within(labFilter).getByRole('button', { name: 'LAERSIU' }));
    await waitFor(() => {
      const cards = servicesSection.querySelectorAll('.svc-grid .svc');
      expect(cards).toHaveLength(2);
    });
  });

  it('renders chemical formulas from the spreadsheet with subscripts, not LaTeX', () => {
    renderWithProviders(<Solucoes />);
    expect(document.body.textContent).not.toMatch(/\$CH_4\$/);
  });
});
