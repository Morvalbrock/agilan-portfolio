import { useState, type FormEvent } from 'react';
import { Bell, LayoutDashboard, LogOut, Table2 } from 'lucide-react';
import { Btn, DemoShell, Field, H, Select, inr, ui } from './kit';
import type { Theme } from './theme';

export interface AdminConfig {
  brand: string;
  theme: Theme;
  /** Plural name of the records, e.g. "Orders", "Leads". */
  entity: string;
  /** Column headings: id, first detail, second detail, figure. */
  columns: [string, string, string, string];
  /** Whether the figure is money (shown as rupees and hidden from Staff). */
  money: boolean;
  /** Heading of the total of the figure column, e.g. "Revenue". */
  totalLabel: string;
  /** In order; the last one means the record is finished. */
  statuses: string[];
  /** id, first detail, second detail, figure, status index */
  records: [string, string, string, number, number][];
  chartTitle: string;
  week: number[];
  notes: string[];
}

type Role = 'Admin' | 'Staff';
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const STATUS_TINT = [
  'bg-amber-100 text-amber-950',
  'bg-sky-100 text-sky-950',
  'bg-violet-100 text-violet-950',
  'bg-emerald-100 text-emerald-950',
];

/** A working back-office panel: sandbox sign-in, two roles, key figures, a chart and a managed table. */
export default function AdminDemo({
  config,
  signedIn = false,
}: {
  config: AdminConfig;
  /** Start past the sign-in screen (used for the showcase card preview). */
  signedIn?: boolean;
}) {
  const { theme, statuses, entity } = config;
  const done = statuses[statuses.length - 1];
  const [role, setRole] = useState<Role | null>(signedIn ? 'Admin' : null);
  const [tab, setTab] = useState<'overview' | 'records'>('overview');
  const [records, setRecords] = useState(() =>
    config.records.map(([id, a, b, figure, s]) => ({
      id,
      a,
      b,
      figure,
      status: statuses[s] ?? '',
    })),
  );
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [notesOpen, setNotesOpen] = useState(false);
  const [unread, setUnread] = useState(config.notes.length);
  const figure = (n: number) => (config.money ? inr(n) : String(n));
  const lower = entity.toLowerCase();

  function signIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setRole(new FormData(e.currentTarget).get('role') === 'Staff' ? 'Staff' : 'Admin');
  }

  if (!role) {
    return (
      <DemoShell
        theme={theme}
        note="Sandbox sign-in: any details work. Records are invented and reset when you leave."
      >
        <form onSubmit={signIn} className="mx-auto grid max-w-sm gap-3 p-6">
          <h3 style={H} className="font-display text-2xl font-extrabold">
            Sign in to {config.brand}
          </h3>
          <Field label="Email" name="email" type="email" defaultValue="demo@example.com" required />
          <Field
            label="Password"
            name="password"
            type="password"
            defaultValue="demo-password"
            required
          />
          <fieldset>
            <legend className="text-sm font-medium">Sign in as</legend>
            {(['Admin', 'Staff'] as const).map((r, i) => (
              <label key={r} className="mt-1 flex min-h-11 items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="role"
                  value={r}
                  defaultChecked={i === 0}
                  className="size-4"
                />
                {r} {r === 'Admin' ? '(full access, can delete)' : '(limited access)'}
              </label>
            ))}
          </fieldset>
          <Btn type="submit">Sign in</Btn>
        </form>
      </DemoShell>
    );
  }

  const q = query.trim().toLowerCase();
  const visible = records.filter(
    (r) =>
      (status === 'All' || r.status === status) &&
      `${r.id} ${r.a} ${r.b}`.toLowerCase().includes(q),
  );
  const total = records.reduce((n, r) => n + r.figure, 0);
  const open = records.filter((r) => r.status !== done).length;
  const max = Math.max(...config.week, 1);
  const showFigure = role === 'Admin' || !config.money;
  const navBtn = (id: typeof tab, label: string, Icon: typeof Bell) => (
    <button
      type="button"
      aria-current={tab === id ? 'page' : undefined}
      onClick={() => setTab(id)}
      className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold ${
        tab === id ? 'bg-[var(--surface)] text-[var(--ink)]' : 'text-[var(--on-brand)]'
      }`}
    >
      <Icon aria-hidden size={18} />
      {label}
    </button>
  );

  return (
    <DemoShell theme={theme} note="Sandbox data. Changes you make here are not saved.">
      <div className="grid @3xl:grid-cols-[13rem_1fr]">
        <nav
          aria-label={config.brand}
          className="flex flex-wrap items-center gap-2 bg-[var(--brand)] p-3 @3xl:flex-col @3xl:items-stretch"
        >
          <p className="px-2 font-display text-lg font-extrabold text-[var(--on-brand)] @3xl:mb-2">
            {config.brand}
          </p>
          {navBtn('overview', 'Overview', LayoutDashboard)}
          {navBtn('records', entity, Table2)}
          <span className="flex-1" />
          <button
            type="button"
            onClick={() => setRole(null)}
            className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[var(--on-brand)]"
          >
            <LogOut aria-hidden size={18} />
            Sign out
          </button>
        </nav>

        <div className="min-w-0 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 style={H} className="text-xl font-bold">
              {tab === 'overview' ? 'Overview' : entity}
            </h3>
            <span className="rounded-full bg-[var(--accent)] px-2.5 py-1 text-xs font-semibold">
              Signed in as {role}
            </span>
            <span className="flex-1" />
            <Btn tone="outline" aria-expanded={notesOpen} onClick={() => setNotesOpen((o) => !o)}>
              <Bell aria-hidden size={18} />
              Notifications ({unread})
            </Btn>
          </div>
          {notesOpen && (
            <section aria-label="Notifications" className={`mt-3 p-3 ${ui.card}`}>
              <ul className="list-disc pl-5 text-sm">
                {config.notes.map((n) => (
                  <li key={n} className={unread ? 'font-semibold' : ''}>
                    {n}
                  </li>
                ))}
              </ul>
              <Btn
                tone="ghost"
                className="px-0"
                disabled={unread === 0}
                onClick={() => setUnread(0)}
              >
                Mark all as read
              </Btn>
            </section>
          )}

          {tab === 'overview' && (
            <>
              <dl className="mt-4 grid grid-cols-2 gap-3 @3xl:grid-cols-4">
                {[
                  [entity, String(records.length)],
                  [config.totalLabel, showFigure ? figure(total) : 'Restricted'],
                  ['Open', String(open)],
                  [done ?? 'Done', String(records.length - open)],
                ].map(([k, v]) => (
                  <div key={k} className={`p-3 ${ui.card}`}>
                    <dt className={`text-xs font-semibold uppercase tracking-wide ${ui.muted}`}>
                      {k}
                    </dt>
                    <dd className="mt-1 text-xl font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
              <figure className={`mt-4 p-4 ${ui.card}`}>
                <figcaption className="text-sm font-semibold">{config.chartTitle}</figcaption>
                <ul className="mt-3 flex h-40 items-end gap-2">
                  {config.week.map((n, i) => (
                    <li
                      key={DAYS[i]}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-xs"
                    >
                      <span className="font-semibold">{n}</span>
                      <span
                        aria-hidden="true"
                        className="w-full rounded-t bg-[var(--brand)]"
                        style={{ height: `${(n / max) * 75}%` }}
                      />
                      <span className={ui.muted}>{DAYS[i]}</span>
                    </li>
                  ))}
                </ul>
              </figure>
            </>
          )}

          {tab === 'records' && (
            <>
              <div className="mt-4 flex flex-wrap items-end gap-3">
                <Field
                  label={`Search ${lower}`}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="min-w-48 flex-1"
                />
                <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
                  {['All', ...statuses].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
              </div>
              <p role="status" className={`mt-2 text-sm ${ui.muted}`}>
                {visible.length} of {records.length} {lower}
              </p>
              <div
                tabIndex={0}
                role="region"
                aria-label={`${entity} table`}
                className={`mt-2 overflow-x-auto ${ui.card}`}
              >
                <table className="w-full min-w-[44rem] whitespace-nowrap text-left text-sm">
                  <thead className="bg-[var(--accent)] text-xs uppercase tracking-wide">
                    <tr>
                      {[...config.columns, 'Status', 'Actions'].map((h) => (
                        <th key={h} scope="col" className="px-3 py-2">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((r) => (
                      <tr key={r.id} className="border-t border-[var(--soft)]">
                        <th scope="row" className="px-3 py-2 font-semibold">
                          {r.id}
                        </th>
                        <td className="px-3 py-2">{r.a}</td>
                        <td className="px-3 py-2">{r.b}</td>
                        <td className="px-3 py-2">{showFigure ? figure(r.figure) : '—'}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`rounded-full px-2 py-1 text-xs font-semibold ${
                              STATUS_TINT[
                                r.status === done ? 3 : Math.min(statuses.indexOf(r.status), 2)
                              ]
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <span className="flex items-center gap-2">
                            <select
                              aria-label={`Change status of ${r.id}`}
                              value={r.status}
                              onChange={(e) =>
                                setRecords((all) =>
                                  all.map((x) =>
                                    x.id === r.id ? { ...x, status: e.target.value } : x,
                                  ),
                                )
                              }
                              className={`w-auto px-2 ${ui.input}`}
                            >
                              {statuses.map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                            {role === 'Admin' && (
                              <Btn
                                tone="ghost"
                                className="px-1"
                                aria-label={`Delete ${r.id}`}
                                onClick={() =>
                                  setRecords((all) => all.filter((x) => x.id !== r.id))
                                }
                              >
                                Delete
                              </Btn>
                            )}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </DemoShell>
  );
}
