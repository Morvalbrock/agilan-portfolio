import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ShowcasePage from '../../src/showcase/ShowcasePage';
import DemoPage from '../../src/showcase/DemoPage';
import { publicData } from '../../src/data';
import { resolveShowcase } from '../../src/data/showcase';
import { useSettingsStore } from '../../src/stores/useSettingsStore';

beforeEach(() => {
  localStorage.clear();
  useSettingsStore.setState({ language: 'en' });
  window.scrollTo = vi.fn();
});

const all = resolveShowcase(publicData.projects);
const cards = () => screen.queryAllByRole('article');
const card = (name: string) => screen.getByRole('heading', { level: 2, name }).closest('article')!;

describe('ShowcasePage', () => {
  it('shows every entry with an honest label and the right action', () => {
    render(<ShowcasePage data={publicData} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Portfolio' })).toBeInTheDocument();
    expect(cards()).toHaveLength(all.length);

    const demo = card('Saree store');
    expect(within(demo).getByText('Interactive demo')).toBeInTheDocument();
    expect(within(demo).getByRole('link', { name: 'Try the demo: Saree store' })).toHaveAttribute(
      'href',
      '#demo/store-sarees',
    );

    expect(screen.queryByText('Concept design')).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /^Try the demo/ })).toHaveLength(
      all.filter((i) => i.demoId).length,
    );

    const client = card(publicData.projects.find((p) => p.id === 'techline-x')!.name);
    expect(within(client).getByText('Client project')).toBeInTheDocument();

    const live = card('Ungal Nesavalan');
    expect(within(live).getByText('Personal project')).toBeInTheDocument();
    expect(within(live).getByRole('link', { name: 'Live demo: Ungal Nesavalan' })).toHaveAttribute(
      'href',
      publicData.projects.find((p) => p.id === 'ungal-nesavalan')?.links?.demo,
    );
  });

  it('offers enquiry options that carry the project reference', async () => {
    const user = userEvent.setup();
    render(<ShowcasePage data={publicData} />);
    const demo = card('Saree store');
    await user.click(within(demo).getByText('Request similar project'));
    for (const name of [
      'I want a similar website',
      'Customize this for my business',
      'Request a quotation',
      'Schedule a consultation',
    ]) {
      const href = within(demo).getByRole('link', { name }).getAttribute('href') ?? '';
      expect(href).toMatch(/^mailto:/);
      expect(decodeURIComponent(href)).toContain('Reference: store-sarees');
      expect(decodeURIComponent(href)).toContain('Category: Online stores');
    }
    const wa = within(demo).getByRole('link', { name: 'Contact via WhatsApp' });
    expect(wa).toHaveAttribute('href', expect.stringMatching(/^https:\/\/wa\.me\/\d+\?text=/));
    expect(decodeURIComponent(wa.getAttribute('href') ?? '')).toContain('Saree store');
  });

  it('filters by category, industry and search, and says when nothing matches', async () => {
    const user = userEvent.setup();
    render(<ShowcasePage data={publicData} />);
    const filters = screen.getByRole('group', { name: 'Filter by category' });
    const ai = within(filters).getByRole('button', { name: /AI assistants/ });
    await user.click(ai);
    expect(ai).toHaveAttribute('aria-pressed', 'true');
    const n = all.filter((i) => i.category === 'ai').length;
    expect(cards()).toHaveLength(n);
    expect(screen.getByRole('status')).toHaveTextContent(`${n} shown`);

    await user.click(within(filters).getByRole('button', { name: /^All/ }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Industry' }), 'healthcare');
    expect(cards()).toHaveLength(all.filter((i) => i.industry === 'healthcare').length);

    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'clinic');
    expect(cards().length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Clinic appointments' })).toBeInTheDocument();

    await user.type(screen.getByRole('searchbox', { name: 'Search' }), ' zzzz');
    expect(cards()).toHaveLength(0);
    expect(screen.getByRole('status')).toHaveTextContent(/Nothing matches/);
  });

  it('omits enquiry options when no contact is published', () => {
    render(<ShowcasePage data={{ ...publicData, contact: {} }} />);
    expect(screen.queryByText('Request similar project')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Have a project in mind?' }),
    ).not.toBeInTheDocument();
  });

  it('translates the page chrome into Tamil and marks card text as English', () => {
    useSettingsStore.setState({ language: 'ta' });
    render(<ShowcasePage data={publicData} />);
    expect(screen.getByRole('heading', { level: 1, name: 'போர்ட்ஃபோலியோ' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Saree store' })).toHaveAttribute('lang', 'en');
  });
});

describe('DemoPage', () => {
  it('runs the demo in a frame that follows the chosen device', async () => {
    const user = userEvent.setup();
    render(<DemoPage demoId="store-sarees" data={publicData} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Saree store' })).toBeInTheDocument();
    expect(screen.getByText('Interactive demo')).toBeInTheDocument();
    expect(await screen.findByText('Thari & Co.')).toBeInTheDocument();
    const frame = screen.getByTestId('demo-frame');
    expect(frame).toHaveStyle({ maxWidth: '100%' });
    await user.click(screen.getByRole('button', { name: 'Mobile' }));
    expect(screen.getByRole('button', { name: 'Mobile' })).toHaveAttribute('aria-pressed', 'true');
    expect(frame).toHaveStyle({ maxWidth: '390px' });
    expect(screen.getByRole('link', { name: 'Request a quotation' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back to portfolio' })).toHaveAttribute(
      'href',
      '#portfolio',
    );
  });

  it('says so when the demo does not exist', () => {
    render(<DemoPage demoId="nope" data={publicData} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'This demo does not exist.',
    );
  });
});
