import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TraditionalPortfolio } from '../../src/traditional/TraditionalPortfolio';
import { WebGLFallback } from '../../src/components/loading/WebGLFallback';
import { publicData } from '../../src/data';
import { useSettingsStore } from '../../src/stores/useSettingsStore';
import type { PublicData } from '../../src/types/portfolio.types';

/** The state before any record is published: profile only. */
const empty: PublicData = {
  ...publicData,
  education: [],
  experience: [],
  skills: { professional: [], learning: [] },
  projects: [],
  achievements: [],
  contact: {},
};

const full: PublicData = {
  ...publicData,
  education: [
    { institution: 'Test College', qualification: 'Diploma', start: '2015', end: '2017' },
  ],
  experience: [
    { organization: 'Acme', role: 'Developer', start: '2023-05', highlights: ['Shipped an app'] },
  ],
  skills: { professional: ['Flutter'], learning: ['React'] },
  projects: [
    {
      id: 'demo',
      name: 'Demo App',
      summary: 'A demo',
      stack: ['Dart'],
      links: { source: 'https://github.com/example/demo' },
    },
  ],
  achievements: [{ title: 'Milestone', date: '2024-01' }],
  contact: {
    email: 'hi@example.com',
    phone: '+911234567890',
    github: 'https://github.com/example',
    resume: 'assets/documents/resume.pdf',
  },
};

beforeEach(() => {
  localStorage.clear();
  useSettingsStore.setState({ language: 'en' });
});

describe('TraditionalPortfolio', () => {
  it('renders every section with a labelled heading and a skip link', () => {
    render(<TraditionalPortfolio data={publicData} />);
    expect(
      screen.getByRole('heading', { level: 1, name: publicData.profile.displayName }),
    ).toBeInTheDocument();
    for (const name of [
      'About',
      'Education',
      'Experience',
      'Skills',
      'Projects',
      'AI Innovation',
      'Achievements',
      'Contact',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute(
      'href',
      '#main',
    );
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('shows truthful empty states and no contact links when data is absent', () => {
    render(<TraditionalPortfolio data={empty} />);
    expect(screen.getAllByRole('note')).toHaveLength(6); // edu, exp, skills, projects, achievements, contact
    expect(screen.getByText(/Public contact details have not been published/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /mailto|GitHub|LinkedIn|resume/i })).toBeNull();
    expect(screen.queryByText('Start My Journey')).toBeNull();
  });

  it('renders approved records and only the links that exist', () => {
    render(<TraditionalPortfolio data={full} />);
    expect(screen.getByRole('heading', { name: 'Developer' })).toBeInTheDocument();
    expect(screen.getByText(/May 2023 – Present/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /hi@example.com/ })).toHaveAttribute(
      'href',
      'mailto:hi@example.com',
    );
    expect(screen.getByRole('link', { name: '+911234567890' })).toHaveAttribute(
      'href',
      'tel:+911234567890',
    );
    expect(screen.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/911234567890',
    );
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/example',
    );
    expect(screen.getByRole('link', { name: 'Download resume' })).toHaveAttribute(
      'href',
      '/assets/documents/resume.pdf',
    );
    expect(screen.queryByRole('link', { name: 'LinkedIn' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Source code' })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );
    expect(screen.queryByRole('link', { name: 'Live demo' })).toBeNull();
  });

  it('switches language, updates <html lang>, and marks English data as lang="en"', async () => {
    const user = userEvent.setup();
    render(<TraditionalPortfolio data={full} />);
    await user.click(screen.getByRole('button', { name: 'தமிழ்' }));
    expect(document.documentElement.lang).toBe('ta');
    expect(screen.getByRole('button', { name: 'தமிழ்' })).toHaveAttribute('aria-pressed', 'true');
    const exp = screen.getByRole('region', { name: 'பணி அனுபவம்' });
    expect(within(exp).getByText('Acme').closest('[lang]')).toHaveAttribute('lang', 'en');
  });

  it('opens and closes the menu with button and Escape, restoring focus', async () => {
    const user = userEvent.setup();
    render(<TraditionalPortfolio data={publicData} />);
    const toggle = screen.getByRole('button', { name: 'Menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveFocus();
  });

  it('every nav link targets an existing section', () => {
    render(<TraditionalPortfolio data={publicData} />);
    const nav = screen.getByRole('navigation', { name: 'Sections' });
    for (const a of within(nav).getAllByRole('link')) {
      const id = a.getAttribute('href')?.slice(1) ?? '';
      expect(document.getElementById(id), id).not.toBeNull();
    }
  });

  it('copies the email and announces the result', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<TraditionalPortfolio data={full} />);
    await user.click(screen.getByRole('button', { name: 'Copy email address' }));
    expect(writeText).toHaveBeenCalledWith('hi@example.com');
    expect(await screen.findByText('Email address copied')).toBeInTheDocument();
  });

  it('shows a start button only when a journey handler is supplied', async () => {
    const user = userEvent.setup();
    const onStart = vi.fn();
    render(<TraditionalPortfolio data={publicData} onStartJourney={onStart} />);
    await user.click(screen.getByRole('button', { name: 'Start My Journey' }));
    expect(onStart).toHaveBeenCalledOnce();
  });
});

describe('WebGLFallback', () => {
  it('explains the problem and links to the text portfolio', () => {
    render(<WebGLFallback reason="unsupported" />);
    expect(screen.getByRole('alert')).toHaveTextContent('3D view unavailable');
    expect(screen.getByRole('link', { name: 'Traditional Portfolio' })).toHaveAttribute(
      'href',
      '#about',
    );
  });
});
