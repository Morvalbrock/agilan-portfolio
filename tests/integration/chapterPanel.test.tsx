import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChapterPanel } from '../../src/ui/ChapterPanel';
import { ChapterContent } from '../../src/ui/ChapterContent';
import { publicData } from '../../src/data';
import { useSettingsStore } from '../../src/stores/useSettingsStore';
import { CHAPTER_IDS } from '../../src/types/world.types';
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
  education: [{ institution: 'Test College', qualification: 'Diploma' }],
  experience: [{ organization: 'Acme', role: 'Developer', start: '2023-05' }],
  skills: { professional: ['Flutter'], learning: ['React'] },
  projects: [
    { id: 'a', name: 'Alpha App', summary: 'First project', stack: ['Dart'], role: 'Lead' },
    { id: 'b', name: 'Beta App', summary: 'Second project' },
  ],
  achievements: [{ title: 'Milestone' }],
  contact: { email: 'hi@example.com' },
};

beforeEach(() => useSettingsStore.setState({ language: 'en' }));

describe('ChapterContent', () => {
  it('renders every chapter without page chrome (no section wrapper or duplicate page headings)', () => {
    for (const id of CHAPTER_IDS) {
      const { container, unmount } = render(<ChapterContent chapter={id} data={full} />);
      expect(container.querySelector('section'), `${id} section`).toBeNull();
      expect(container.querySelector('h2'), `${id} h2`).toBeNull();
      expect(container.textContent?.trim().length, `${id} content`).toBeGreaterThan(0);
      unmount();
    }
  });

  it('shows the same honest empty state as the page when nothing is confirmed', () => {
    render(<ChapterContent chapter="education" data={empty} />);
    expect(screen.getByRole('note')).toHaveTextContent(/will be published once they are confirmed/);
  });

  it('lists projects as keyboard-operable disclosures that open to show detail', async () => {
    const user = userEvent.setup();
    render(<ChapterContent chapter="projects" data={full} />);
    const alpha = screen.getByText('Alpha App').closest('details')!;
    expect(alpha.open).toBe(false);
    await user.click(screen.getByText('Alpha App'));
    expect(alpha.open).toBe(true);
    expect(within(alpha).getByText('First project')).toBeVisible();
    expect(within(alpha).getByText(/Dart/)).toBeInTheDocument();
    // the other project stays closed
    expect((screen.getByText('Beta App').closest('details') as HTMLDetailsElement).open).toBe(
      false,
    );
  });

  it('follows the interface language for chrome while data text stays marked as English', () => {
    useSettingsStore.setState({ language: 'ta' });
    const { container } = render(<ChapterContent chapter="education" data={full} />);
    expect(container.querySelector('[lang="en"]')).toHaveTextContent('Test College');
  });
});

describe('ChapterPanel', () => {
  it('is a labelled dialog, focuses its heading, and returns focus to the opener on close', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onClose = vi.fn();
    function Host({ open }: { open: boolean }) {
      return (
        <>
          <button>opener</button>
          {open && <ChapterPanel chapter="education" data={full} onClose={onClose} />}
        </>
      );
    }
    const { rerender } = render(<Host open={false} />);
    screen.getByRole('button', { name: 'opener' }).focus();
    rerender(<Host open />);

    const dialog = screen.getByRole('dialog', { name: 'Education Street' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(within(dialog).getByRole('heading', { name: 'Education Street' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(<Host open={false} />);
    await vi.advanceTimersByTimeAsync(10);
    expect(screen.getByRole('button', { name: 'opener' })).toHaveFocus();
    vi.useRealTimers();
  });

  it('wraps Tab and Shift+Tab inside the dialog', async () => {
    const user = userEvent.setup();
    render(<ChapterPanel chapter="projects" data={full} onClose={() => {}} />);
    const dialog = screen.getByRole('dialog');
    const close = within(dialog).getByRole('button', { name: 'Close' });
    // jsdom has no layout, so give the controls a box the way a browser would.
    for (const el of dialog.querySelectorAll('button, summary')) {
      Object.defineProperty(el, 'offsetParent', { get: () => document.body });
    }
    const summaries = dialog.querySelectorAll('summary');
    const last = summaries[summaries.length - 1] as HTMLElement;
    last.focus();
    await user.tab();
    expect(close).toHaveFocus(); // wrapped from last back to first
    await user.tab({ shift: true });
    expect(last).toHaveFocus(); // and back the other way
  });
});
