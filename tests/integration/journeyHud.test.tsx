import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { JourneyHud } from '../../src/components/hud/JourneyHud';
import { MiniMap } from '../../src/components/hud/MiniMap';
import { Journey } from '../../src/journey/Journey';
import { useJourneyStore } from '../../src/stores/useJourneyStore';
import { useSettingsStore } from '../../src/stores/useSettingsStore';

const noop = () => {};

beforeEach(() => {
  useSettingsStore.setState({ language: 'en', guideSeen: false });
  useJourneyStore.setState({ mode: 'guided' });
});

describe('JourneyHud', () => {
  it('reports progress and the visited count to assistive tech', () => {
    render(
      <JourneyHud
        here="skills"
        progress={0.42}
        visited={3}
        onChapter={noop}
        onMode={noop}
        onReset={noop}
      />,
    );
    const bar = screen.getByRole('progressbar', { name: 'Journey progress' });
    expect(bar.getAttribute('aria-valuenow')).toBe('42');
    expect(bar.getAttribute('aria-valuetext')).toBe('42%. 3 of 8 chapters visited');
    expect(screen.getByText('Skills Laboratory')).toBeTruthy();
  });

  it('menu: choosing a chapter calls back, closes the menu and marks the current chapter', () => {
    const onChapter = vi.fn();
    render(
      <JourneyHud
        here="skills"
        progress={0}
        visited={0}
        onChapter={onChapter}
        onMode={noop}
        onReset={noop}
      />,
    );
    expect(screen.queryByRole('navigation', { name: 'Chapters' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    const nav = screen.getByRole('navigation', { name: 'Chapters' });
    expect(within(nav).getByRole('button', { name: 'Skills' }).getAttribute('aria-current')).toBe(
      'location',
    );
    fireEvent.click(within(nav).getByRole('button', { name: 'Projects' }));
    expect(onChapter).toHaveBeenCalledWith('projects');
    expect(screen.queryByRole('navigation', { name: 'Chapters' })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Menu' }));
  });

  it('offers the resume only when one is published', () => {
    const { unmount } = render(
      <JourneyHud
        here={null}
        progress={0}
        visited={0}
        onChapter={noop}
        onMode={noop}
        onReset={noop}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.queryByRole('link', { name: 'Download resume' })).toBeNull();
    unmount();
    render(
      <JourneyHud
        here={null}
        progress={0}
        visited={0}
        resume="assets/documents/resume.pdf"
        onChapter={noop}
        onMode={noop}
        onReset={noop}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByRole('link', { name: 'Download resume' }).getAttribute('href')).toContain(
      'assets/documents/resume.pdf',
    );
  });

  it('mode buttons keep their full names and report the pressed mode; labels follow the language', () => {
    const onMode = vi.fn();
    render(
      <JourneyHud
        here={null}
        progress={0}
        visited={0}
        onChapter={noop}
        onMode={onMode}
        onReset={noop}
      />,
    );
    expect(screen.getByRole('button', { name: 'Guided Story' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Free Exploration' }));
    expect(onMode).toHaveBeenCalledWith('free');
    fireEvent.click(screen.getByRole('button', { name: 'தமிழ்' }));
    expect(screen.getByRole('progressbar', { name: 'பயண முன்னேற்றம்' })).toBeTruthy();
  });
});

describe('MiniMap', () => {
  it('marks visited and current chapters and describes itself in text', () => {
    const journey = new Journey();
    const { container } = render(
      <MiniMap
        journey={journey}
        here="education"
        visited={['welcome', 'education']}
        x={10}
        z={-8}
        yaw={0}
      />,
    );
    const q = (id: string) => container.querySelector(`[data-chapter=${id}]`)!;
    expect(q('welcome').getAttribute('data-visited')).toBe('true');
    expect(q('education').getAttribute('data-current')).toBe('true');
    expect(q('contact').getAttribute('data-visited')).toBe('false');
    expect(container.querySelectorAll('[data-chapter]').length).toBe(8);
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
      'Mini-map. Education Street. 2 of 8 chapters visited',
    );
  });
});

describe('settings', () => {
  it('remembers that the control tip was dismissed and ignores junk in storage', () => {
    useSettingsStore.getState().dismissGuide();
    expect(JSON.parse(localStorage.getItem('agilan.settings')!).state.guideSeen).toBe(true);
    localStorage.setItem(
      'agilan.settings',
      JSON.stringify({ state: { language: 'xx', guideSeen: 'yes' }, version: 0 }),
    );
    void useSettingsStore.persist.rehydrate();
    expect(useSettingsStore.getState().guideSeen).toBe(false);
    expect(useSettingsStore.getState().language).toBe('en');
  });
});
