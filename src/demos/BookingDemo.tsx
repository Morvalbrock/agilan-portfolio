import { useMemo, useState, type FormEvent } from 'react';
import { Brand, Btn, DemoShell, Field, H, Select, inr, ui } from './kit';
import type { Theme } from './theme';

export interface BookingConfig {
  brand: string;
  icon: string;
  theme: Theme;
  note: string;
  serviceTitle: string;
  /** name, detail, price, providers (when the visitor chooses a person) */
  services: { name: string; meta: string; price: number; providers?: string[] }[];
  providerLabel?: string;
  slotTitle: string;
  slots: string[];
  /** Word between the date and the slot in sentences: " at " for times, ", " for durations. */
  slotJoin: string;
  /** Day of the week that is closed (0 = Sunday), or -1 for none. */
  closedDay: number;
  personLabel: string;
  priceNote: string;
  /** e.g. "appointment", "reservation". */
  noun: string;
}

const cost = (n: number) => (n === 0 ? 'Free' : inr(n));
const STEPS = ['Choose', 'Date', 'Your details', 'Confirmed'];

interface Booking {
  ref: string;
  text: string;
  when: string;
  name: string;
}

function nextDays(from: Date, closedDay: number) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i + 1);
    return {
      key: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`,
      weekday: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      closed: d.getDay() === closedDay,
      seed: d.getDate(),
    };
  });
}
/** A fixed pattern of already-taken slots, so the demo shows unavailable choices. */
const isTaken = (seed: number, slotIndex: number) => (seed + slotIndex * 3) % 4 === 0;

/** A working booking flow: choose, pick a date and slot, give details, confirm, cancel. */
export default function BookingDemo({ config }: { config: BookingConfig }) {
  const { theme, services } = config;
  const days = useMemo(() => nextDays(new Date(), config.closedDay), [config.closedDay]);
  const [step, setStep] = useState(0);
  const [serviceIndex, setServiceIndex] = useState(0);
  const service = services[serviceIndex] ?? services[0]!;
  const [provider, setProvider] = useState(service.providers?.[0] ?? '');
  const [day, setDay] = useState(days.find((d) => !d.closed) ?? days[0]);
  const [slot, setSlot] = useState<string | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const last = bookings[bookings.length - 1];
  const when = slot && day ? `${day.weekday} ${day.label}${config.slotJoin}${slot}` : '';

  function confirm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!when) return;
    const name = String(new FormData(e.currentTarget).get('name') ?? '');
    setBookings((b) => [
      ...b,
      {
        ref: `BK-${2040 + b.length}`,
        text: `${service.name}${provider ? ` with ${provider}` : ''}`,
        when,
        name,
      },
    ]);
    setStep(3);
  }
  function restart() {
    setSlot(null);
    setStep(0);
  }

  return (
    <DemoShell theme={theme} note={config.note}>
      <header className="flex items-center gap-2 border-b border-[var(--soft)] bg-[var(--surface)] px-4 py-3">
        <span aria-hidden="true" className="text-2xl">
          {config.icon}
        </span>
        <Brand theme={theme}>{config.brand}</Brand>
      </header>

      <ol
        aria-label="Booking steps"
        className="flex flex-wrap gap-2 px-4 pt-4 text-xs font-semibold"
      >
        {STEPS.map((s, i) => (
          <li
            key={s}
            aria-current={i === step ? 'step' : undefined}
            className={`rounded-full px-3 py-1.5 ${
              i === step
                ? 'bg-[var(--brand)] text-[var(--on-brand)]'
                : i < step
                  ? 'bg-[var(--accent)] text-[var(--ink)]'
                  : 'bg-[var(--surface)] text-[var(--muted)]'
            }`}
          >
            {i + 1}. {s}
          </li>
        ))}
      </ol>

      <div className="grid gap-4 p-4 @3xl:grid-cols-[1fr_18rem]">
        <div className={`p-4 ${ui.card}`}>
          {step === 0 && (
            <>
              <fieldset>
                <legend className="text-lg font-bold">{config.serviceTitle}</legend>
                <div className="mt-2 grid gap-2 @xl:grid-cols-3">
                  {services.map((s, i) => (
                    <label
                      key={s.name}
                      className={`flex cursor-pointer flex-col rounded-lg border-2 p-3 text-sm ${
                        serviceIndex === i
                          ? 'border-[var(--brand)] bg-[var(--accent)]'
                          : 'border-[var(--soft)]'
                      }`}
                    >
                      <span className="flex items-center gap-2 font-semibold">
                        <input
                          type="radio"
                          name="service"
                          className="size-4"
                          checked={serviceIndex === i}
                          onChange={() => {
                            setServiceIndex(i);
                            setProvider(s.providers?.[0] ?? '');
                          }}
                        />
                        {s.name}
                      </span>
                      <span className="mt-1">
                        {s.meta} · {cost(s.price)}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {config.providerLabel && service.providers && (
                <Select
                  label={config.providerLabel}
                  className="mt-4"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                >
                  {service.providers.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </Select>
              )}
              <Btn className="mt-4" onClick={() => setStep(1)}>
                Continue
              </Btn>
            </>
          )}

          {step === 1 && day && (
            <>
              <h3 style={H} className="text-lg font-bold">
                Pick a date
              </h3>
              <div role="group" aria-label="Date" className="mt-2 flex flex-wrap gap-2">
                {days.map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    disabled={d.closed}
                    aria-pressed={day.key === d.key}
                    onClick={() => {
                      setDay(d);
                      setSlot(null);
                    }}
                    className={`min-h-14 min-w-16 rounded-lg border-2 px-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${
                      day.key === d.key
                        ? 'border-[var(--brand)] bg-[var(--brand)] text-[var(--on-brand)]'
                        : 'border-[var(--soft)] bg-[var(--surface)]'
                    }`}
                  >
                    <span className="block text-xs font-medium">
                      {d.closed ? 'Closed' : d.weekday}
                    </span>
                    {d.label}
                  </button>
                ))}
              </div>
              <h3 style={H} className="mt-4 text-lg font-bold">
                {config.slotTitle}
              </h3>
              <div
                role="group"
                aria-label={config.slotTitle}
                className="mt-2 grid grid-cols-2 gap-2 @sm:grid-cols-3 @xl:grid-cols-5"
              >
                {config.slots.map((s, i) => {
                  const taken = isTaken(day.seed, i);
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={taken}
                      aria-pressed={slot === s}
                      aria-label={taken ? `${s}, unavailable` : s}
                      onClick={() => setSlot(s)}
                      className={`min-h-11 rounded-lg border-2 px-1 text-sm font-semibold disabled:cursor-not-allowed disabled:line-through disabled:opacity-50 ${
                        slot === s
                          ? 'border-[var(--brand)] bg-[var(--brand)] text-[var(--on-brand)]'
                          : 'border-[var(--soft)] bg-[var(--surface)]'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Btn tone="outline" onClick={() => setStep(0)}>
                  Back
                </Btn>
                <Btn disabled={!slot} onClick={() => setStep(2)}>
                  Continue
                </Btn>
              </div>
            </>
          )}

          {step === 2 && (
            <form onSubmit={confirm} className="grid gap-3">
              <h3 style={H} className="text-lg font-bold">
                Your details
              </h3>
              <Field
                label={config.personLabel}
                name="name"
                defaultValue="Sample Customer"
                required
              />
              <Field label="Phone" name="phone" defaultValue="90000 00000" required />
              <Field label="Notes (optional)" name="notes" />
              <div className="flex flex-wrap gap-2">
                <Btn tone="outline" onClick={() => setStep(1)}>
                  Back
                </Btn>
                <Btn type="submit">Confirm {config.noun}</Btn>
              </div>
            </form>
          )}

          {step === 3 && last && (
            <div role="status">
              <h3 style={H} className="text-xl font-bold">
                Your {config.noun} is confirmed
              </h3>
              <p className="mt-2">
                {last.name}, {last.text} is booked for <strong>{last.when}</strong>. Reference{' '}
                <strong>{last.ref}</strong>.
              </p>
              <Btn className="mt-4" onClick={restart}>
                Book another
              </Btn>
            </div>
          )}
          {step === 3 && !last && <Btn onClick={restart}>Book again</Btn>}
        </div>

        <aside className={`h-fit p-4 ${ui.card}`}>
          <h3 style={H} className="text-base font-bold">
            Summary
          </h3>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt className={ui.muted}>Choice</dt>
            <dd className="font-medium">{service.name}</dd>
            {provider && (
              <>
                <dt className={ui.muted}>{config.providerLabel}</dt>
                <dd className="font-medium">{provider}</dd>
              </>
            )}
            <dt className={ui.muted}>When</dt>
            <dd className="font-medium">{when || 'Not chosen yet'}</dd>
            <dt className={ui.muted}>Price</dt>
            <dd className="font-medium">
              {cost(service.price)} {config.priceNote}
            </dd>
          </dl>
          <h3 style={H} className="mt-4 text-base font-bold">
            My bookings
          </h3>
          {bookings.length === 0 ? (
            <p className={`mt-1 text-sm ${ui.muted}`}>No bookings yet.</p>
          ) : (
            <ul className="mt-1 divide-y divide-[var(--soft)] text-sm">
              {bookings.map((b) => (
                <li key={b.ref} className="flex items-center justify-between gap-2 py-2">
                  <span>
                    <strong>{b.ref}</strong> · {b.when}
                  </span>
                  <Btn
                    tone="ghost"
                    className="px-1"
                    aria-label={`Cancel booking ${b.ref}`}
                    onClick={() => setBookings((all) => all.filter((x) => x.ref !== b.ref))}
                  >
                    Cancel
                  </Btn>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </DemoShell>
  );
}
