import type { CSSProperties, ReactNode } from 'react';
import type { BrowserLayout, Palette, PhoneLayout, Preview } from '../data/showcase';

/**
 * Small code-drawn previews for the showcase cards: a browser window, a phone, or an automation flow.
 * They are original sketches of a layout, not screenshots, and are decorative (the card text carries the
 * meaning), so the whole drawing is hidden from assistive technology.
 */
export function Mockup({ preview }: { preview: Preview }) {
  const p = preview.palette;
  return (
    <div aria-hidden="true" className="border-b border-line bg-sage/50 p-4">
      {preview.frame === 'browser' && (
        <div className="overflow-hidden rounded-xl border border-black/15 shadow-md">
          <div className="flex items-center gap-1.5 bg-white px-3 py-2">
            <i className="size-2 rounded-full bg-[#ef6a5e]" />
            <i className="size-2 rounded-full bg-[#f5bd4f]" />
            <i className="size-2 rounded-full bg-[#61c454]" />
            <i className="ml-2 h-2 flex-1 rounded-full bg-black/10" />
          </div>
          <div
            className="flex aspect-[16/10] flex-col gap-2.5 overflow-hidden p-3.5"
            style={{ background: p.bg }}
          >
            {BROWSER[preview.layout](p, preview.animated ? 'float' : '')}
          </div>
        </div>
      )}
      {preview.frame === 'phone' && (
        <div className="flex aspect-[16/11] items-center justify-center">
          <div className="flex h-full w-[34%] min-w-24 flex-col overflow-hidden rounded-[1.1rem] border-[5px] border-navy shadow-md">
            <div
              className="flex flex-1 flex-col gap-1.5 overflow-hidden p-2"
              style={{ background: p.bg }}
            >
              {PHONE[preview.layout](p)}
            </div>
          </div>
        </div>
      )}
      {preview.frame === 'flow' && (
        <div
          className="flex aspect-[16/11] flex-col justify-center gap-1 rounded-xl border border-black/10 p-3"
          style={{ background: p.bg }}
        >
          {preview.steps.map((s, i) => (
            <div key={s} className="flex flex-col items-center gap-1">
              {i > 0 && <i className="h-2 w-0.5" style={{ background: p.brand, opacity: 0.5 }} />}
              <span
                className="w-4/5 rounded-full px-3 py-1 text-center text-[0.7rem] font-semibold leading-tight"
                style={
                  i % 2 === 1
                    ? { background: p.brand, color: p.bg }
                    : { background: '#fff', color: p.ink, border: `1px solid ${p.accent}` }
                }
              >
                {s}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** A rounded block. `o` is opacity. */
function B({
  c,
  o,
  className = '',
  style,
}: {
  c: string;
  o?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <i
      className={`block shrink-0 rounded-md ${className}`}
      style={{ background: c, opacity: o, ...style }}
    />
  );
}
/** A text line. */
function T({ p, w, big = false, o = 0.75 }: { p: Palette; w: string; big?: boolean; o?: number }) {
  return (
    <i
      className={`block shrink-0 rounded-full ${big ? 'h-2.5' : 'h-1.5'}`}
      style={{ width: w, background: p.ink, opacity: o }}
    />
  );
}
function Nav({ p }: { p: Palette }) {
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <B c={p.brand} className="size-3 rounded-full" />
      <span className="flex-1" />
      <T p={p} w="1.1rem" o={0.35} />
      <T p={p} w="1.1rem" o={0.35} />
      <T p={p} w="1.1rem" o={0.35} />
      <B c={p.brand} className="h-3 w-8 rounded-full" />
    </div>
  );
}
const Row = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`flex min-h-0 gap-2 ${className}`}>{children}</div>
);
const Col = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`flex min-h-0 min-w-0 flex-col gap-1.5 ${className}`}>{children}</div>
);

const BROWSER: Record<BrowserLayout, (p: Palette, motion: string) => ReactNode> = {
  store: (p) => (
    <>
      <Nav p={p} />
      <Row className="h-[38%] items-center rounded-lg p-3">
        <Col className="flex-1">
          <T p={p} w="70%" big />
          <T p={p} w="45%" />
          <B c={p.brand} className="mt-1 h-3 w-12 rounded-full" />
        </Col>
        <B c={p.accent} className="aspect-square h-full rounded-full" />
      </Row>
      <Row className="flex-1">
        {[0, 1, 2, 3].map((i) => (
          <Col key={i} className="flex-1">
            <B c={i % 2 ? p.accent : p.brand} o={i % 2 ? 1 : 0.8} className="w-full flex-1" />
            <T p={p} w="80%" />
            <T p={p} w="40%" o={0.4} />
          </Col>
        ))}
      </Row>
    </>
  ),
  product: (p) => (
    <>
      <Nav p={p} />
      <Row className="flex-1">
        <B c={p.accent} className="h-full w-[46%] rounded-lg" />
        <Col className="flex-1 justify-center">
          <T p={p} w="85%" big />
          <T p={p} w="35%" o={0.45} />
          <T p={p} w="95%" o={0.3} />
          <T p={p} w="75%" o={0.3} />
          <Row className="mt-1">
            {[0.9, 0.6, 0.35].map((o) => (
              <B key={o} c={p.ink} o={o} className="size-3 rounded-full" />
            ))}
          </Row>
          <B c={p.brand} className="mt-1 h-4 w-full rounded-full" />
        </Col>
      </Row>
    </>
  ),
  business: (p) => (
    <>
      <Nav p={p} />
      <Row className="flex-1 items-center">
        <Col className="flex-1">
          <T p={p} w="90%" big />
          <T p={p} w="65%" big />
          <T p={p} w="80%" o={0.35} />
          <B c={p.brand} className="mt-1 h-3.5 w-14 rounded-full" />
        </Col>
        <B c={p.accent} className="h-full w-[42%] rounded-xl" />
      </Row>
      <Row className="h-[26%]">
        {[0, 1, 2].map((i) => (
          <Col key={i} className="flex-1 rounded-lg bg-white p-2">
            <B c={p.brand} className="size-2.5 rounded-full" />
            <T p={p} w="80%" o={0.4} />
          </Col>
        ))}
      </Row>
    </>
  ),
  gallery: (p) => (
    <>
      <Nav p={p} />
      <Col className="items-center">
        <T p={p} w="50%" big />
        <T p={p} w="30%" o={0.4} />
      </Col>
      <div className="grid min-h-0 flex-1 grid-cols-3 grid-rows-2 gap-1.5">
        {[1, 0.5, 0.8, 0.45, 0.9, 0.6].map((o, i) => (
          <B key={i} c={i % 2 ? p.accent : p.brand} o={o} className="size-full" />
        ))}
      </div>
    </>
  ),
  booking: (p) => (
    <>
      <Nav p={p} />
      <Row className="flex-1 items-center">
        <Col className="flex-1">
          <T p={p} w="90%" big />
          <T p={p} w="60%" big />
          <T p={p} w="85%" o={0.35} />
          <T p={p} w="70%" o={0.35} />
        </Col>
        <Col className="w-[42%] rounded-xl bg-white p-2.5 shadow-sm">
          <T p={p} w="60%" />
          <B c={p.accent} className="h-3 w-full" />
          <B c={p.accent} className="h-3 w-full" />
          <B c={p.brand} className="h-3.5 w-full rounded-full" />
        </Col>
      </Row>
    </>
  ),
  list: (p) => (
    <>
      <Nav p={p} />
      <T p={p} w="45%" big />
      <Col className="flex-1">
        {[0, 1, 2].map((i) => (
          <Row key={i} className="flex-1 items-center rounded-lg bg-white/70 p-1.5">
            <B c={i === 1 ? p.brand : p.accent} className="aspect-square h-full" />
            <Col className="flex-1">
              <T p={p} w="70%" />
              <T p={p} w="90%" o={0.3} />
            </Col>
            <B c={p.brand} o={0.85} className="h-3 w-8 rounded-full" />
          </Row>
        ))}
      </Col>
    </>
  ),
  scene: (p, motion) => (
    <div className="relative -m-3.5 flex-1 overflow-hidden">
      <B
        c="#fff"
        o={0.8}
        className={`absolute left-[12%] top-[14%] h-3 w-12 rounded-full ${motion}`}
      />
      <B c="#fff" o={0.6} className="absolute right-[16%] top-[24%] h-2.5 w-9 rounded-full" />
      <B c={p.accent} className={`absolute right-[10%] top-[8%] size-6 rounded-full ${motion}`} />
      <B
        c={p.brand}
        o={0.55}
        className="absolute -left-[10%] bottom-[-35%] h-[75%] w-[70%] rounded-[50%]"
      />
      <B
        c={p.brand}
        className="absolute -right-[15%] bottom-[-45%] h-[85%] w-[85%] rounded-[50%]"
      />
      <B
        c="#f6e7c8"
        className="absolute bottom-[6%] left-[18%] h-2 w-[64%] -rotate-6 rounded-full"
      />
      <B c="#fffaf1" className="absolute bottom-[30%] left-[22%] h-6 w-7 rounded-sm" />
      <B c={p.accent} className="absolute bottom-[44%] left-[20%] h-2.5 w-9 rounded-sm" />
      <B c="#fffaf1" className="absolute bottom-[34%] right-[22%] h-8 w-6 rounded-sm" />
      <B c={p.ink} className="absolute bottom-[48%] right-[21%] h-2 w-8 rounded-sm" />
      <B
        c={p.ink}
        className={`absolute bottom-[14%] left-[48%] h-5 w-2.5 rounded-full ${motion}`}
      />
    </div>
  ),
  story: (p, motion) => (
    <div className="relative flex flex-1 flex-col justify-center gap-2">
      <B c={p.brand} className={`absolute -right-4 top-0 size-20 rounded-full ${motion}`} />
      <B c={p.accent} className="absolute bottom-1 right-14 size-7 rounded-full" />
      <i className="relative block h-4 w-[62%] rounded-full" style={{ background: p.ink }} />
      <i className="relative block h-4 w-[44%] rounded-full" style={{ background: p.ink }} />
      <T p={p} w="35%" o={0.45} />
      <B c={p.accent} className="relative h-4 w-16 rounded-full" />
    </div>
  ),
  landing: (p, motion) => (
    <>
      <Nav p={p} />
      <Col className="relative flex-1 items-center justify-center">
        <B
          c={p.accent}
          o={0.35}
          className={`absolute left-2 top-1 size-9 rounded-full ${motion}`}
        />
        <B
          c={p.brand}
          o={0.2}
          className={`absolute bottom-0 right-3 size-12 rounded-full ${motion}`}
        />
        <T p={p} w="66%" big />
        <T p={p} w="48%" big />
        <T p={p} w="56%" o={0.35} />
        <Row className="mt-1">
          <B c={p.brand} className="h-4 w-14 rounded-full" />
          <B c={p.accent} className="h-4 w-14 rounded-full" />
        </Row>
      </Col>
      <Row className="h-[18%]">
        {[0, 1, 2, 3].map((i) => (
          <B key={i} c="#fff" className="h-full flex-1 rounded-lg" />
        ))}
      </Row>
    </>
  ),
  profile: (p) => (
    <>
      <Nav p={p} />
      <Row className="items-center">
        <B c={p.brand} className="size-10 rounded-full" />
        <Col className="flex-1">
          <T p={p} w="55%" big />
          <T p={p} w="75%" o={0.35} />
        </Col>
      </Row>
      <div className="grid min-h-0 flex-1 grid-cols-3 gap-1.5">
        {[0, 1, 2].map((i) => (
          <B
            key={i}
            c={i === 1 ? p.brand : p.accent}
            o={i === 1 ? 0.85 : 1}
            className="size-full rounded-lg"
          />
        ))}
      </div>
    </>
  ),
  dashboard: (p) => (
    <Row className="-m-3.5 flex-1">
      <div className="flex w-[20%] flex-col gap-1.5 p-2.5" style={{ background: p.brand }}>
        <B c={p.accent} className="size-3 rounded-full" />
        {[0.9, 0.45, 0.45, 0.45].map((o, i) => (
          <i key={i} className="block h-1.5 w-[90%] rounded-full bg-white" style={{ opacity: o }} />
        ))}
      </div>
      <Col className="flex-1 bg-white/60 p-2.5">
        <Row className="h-[28%]">
          {[0, 1, 2].map((i) => (
            <Col key={i} className="flex-1 rounded-lg bg-white p-1.5 shadow-sm">
              <T p={p} w="50%" o={0.35} />
              <T p={p} w="70%" big />
            </Col>
          ))}
        </Row>
        <Row className="flex-1 items-end rounded-lg bg-white p-2 shadow-sm">
          {[40, 65, 50, 85, 60, 95, 75].map((h, i) => (
            <B
              key={i}
              c={i === 5 ? p.accent : p.brand}
              className="flex-1"
              style={{ height: `${h}%` }}
            />
          ))}
        </Row>
      </Col>
    </Row>
  ),
};

function TabBar({ p }: { p: Palette }) {
  return (
    <Row className="shrink-0 justify-around rounded-full bg-white px-2 py-1">
      {[1, 0.3, 0.3, 0.3].map((o, i) => (
        <B key={i} c={p.brand} o={o} className="size-2 rounded-full" />
      ))}
    </Row>
  );
}

const PHONE: Record<PhoneLayout, (p: Palette) => ReactNode> = {
  feed: (p) => (
    <>
      <Row className="shrink-0 items-center">
        <T p={p} w="50%" big />
        <span className="flex-1" />
        <B c={p.accent} className="size-2.5 rounded-full" />
      </Row>
      {[p.accent, p.brand, p.brand].map((c, i) => (
        <Col key={i} className="flex-1 justify-center rounded-md bg-white p-1.5">
          <Row className="items-center">
            <T p={p} w="55%" />
            <span className="flex-1" />
            <B c={c} className="h-1.5 w-4 rounded-full" />
          </Row>
          <T p={p} w="85%" o={0.3} />
        </Col>
      ))}
      <TabBar p={p} />
    </>
  ),
  call: (p) => (
    <>
      <div
        className="relative flex flex-1 items-center justify-center rounded-md"
        style={{ background: p.brand }}
      >
        <B c="#fff" o={0.9} className="size-8 rounded-full" />
        <B c={p.bg} className="absolute bottom-1 right-1 h-6 w-4 rounded-sm" />
      </div>
      <Row className="shrink-0 justify-center py-0.5">
        <B c={p.ink} o={0.25} className="size-3.5 rounded-full" />
        <B c={p.accent} className="size-3.5 rounded-full" />
        <B c={p.ink} o={0.25} className="size-3.5 rounded-full" />
      </Row>
    </>
  ),
  scan: (p) => (
    <>
      <T p={p} w="60%" big />
      <div
        className="relative flex flex-1 items-center justify-center rounded-md border-2 border-dashed"
        style={{ borderColor: p.brand }}
      >
        <B c={p.accent} className="h-0.5 w-4/5 rounded-full" />
      </div>
      {[0, 1].map((i) => (
        <Row key={i} className="shrink-0 items-center rounded-md bg-white p-1.5">
          <B c={p.brand} className="size-2.5" />
          <T p={p} w="60%" o={0.5} />
        </Row>
      ))}
    </>
  ),
  shop: (p) => (
    <>
      <B c="#fff" className="h-3 w-full rounded-full" />
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <Col key={i} className="rounded-md bg-white p-1">
            <B c={i % 3 === 0 ? p.brand : p.accent} className="w-full flex-1" />
            <T p={p} w="70%" o={0.5} />
          </Col>
        ))}
      </div>
      <TabBar p={p} />
    </>
  ),
  auth: (p) => (
    <Col className="flex-1 items-center justify-center">
      <B c={p.brand} className="mb-1 size-7 rounded-xl" />
      <T p={p} w="60%" big />
      <T p={p} w="40%" o={0.35} />
      <B c="#fff" className="mt-1 h-3.5 w-full" />
      <B c="#fff" className="h-3.5 w-full" />
      <B c={p.brand} className="h-3.5 w-full rounded-full" />
      <T p={p} w="50%" o={0.3} />
    </Col>
  ),
  calendar: (p) => (
    <>
      <T p={p} w="55%" big />
      <div className="grid shrink-0 grid-cols-7 gap-1 rounded-md bg-white p-1.5">
        {Array.from({ length: 21 }, (_, i) => (
          <B
            key={i}
            c={i === 10 ? p.brand : p.ink}
            o={i === 10 ? 1 : 0.18}
            className="aspect-square w-full rounded-full"
          />
        ))}
      </div>
      <Row className="shrink-0">
        <B c={p.accent} className="h-3 flex-1 rounded-full" />
        <B c="#fff" className="h-3 flex-1 rounded-full" />
        <B c="#fff" className="h-3 flex-1 rounded-full" />
      </Row>
      <span className="flex-1" />
      <B c={p.brand} className="h-3.5 w-full rounded-full" />
    </>
  ),
};
