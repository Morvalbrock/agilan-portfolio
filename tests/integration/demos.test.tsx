import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminDemo from '../../src/demos/AdminDemo';
import BookingDemo from '../../src/demos/BookingDemo';
import ChatbotDemo from '../../src/demos/ChatbotDemo';
import StoreDemo from '../../src/demos/StoreDemo';
import { DemoView } from '../../src/demos';
import { DEMO_CATALOG } from '../../src/demos/catalog';
import { Suspense } from 'react';

const config = <E extends string>(id: string, engine: E) => {
  const d = DEMO_CATALOG.find((x) => x.id === id);
  if (!d || d.engine !== engine) throw new Error(id);
  return d.config as Extract<(typeof DEMO_CATALOG)[number], { engine: E }>['config'];
};
const store = config('store-sarees', 'store');
const clinic = config('booking-clinic', 'booking');
const orders = config('app-orders', 'admin');
const support = config('ai-store-support', 'chatbot');

describe('every demo in the catalogue', () => {
  it.each(DEMO_CATALOG.map((d) => [d.id, d] as const))('%s opens', async (_id, demo) => {
    render(
      <Suspense fallback={null}>
        <DemoView demo={demo} />
      </Suspense>,
    );
    expect(
      await screen.findAllByText(
        new RegExp(demo.config.brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
      ),
    ).not.toHaveLength(0);
  });
});

describe('StoreDemo', () => {
  it('searches, fills a cart, and completes a sandbox checkout', async () => {
    const user = userEvent.setup();
    render(<StoreDemo config={store} />);
    expect(screen.getByRole('status')).toHaveTextContent('8 products');

    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'cotton');
    expect(screen.getByRole('status')).toHaveTextContent('3 products');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Sort by' }), 'low');
    const names = screen
      .getAllByRole('heading', { level: 3, name: /cotton/ })
      .map((h) => h.textContent);
    expect(names[0]).toBe('Daily wear cotton saree, sage');

    const add = screen.getByRole('button', { name: 'Add Daily wear cotton saree, sage to cart' });
    await user.click(add);
    await user.click(add);
    await user.click(
      screen.getByRole('button', { name: 'Add Checked cotton saree, mustard to cart' }),
    );
    await user.click(screen.getByRole('button', { name: /Cart \(3\)/ }));
    const cart = screen.getByRole('region', { name: 'Cart' });
    expect(within(cart).getByText('₹3,430')).toBeInTheDocument(); // 2 × 990 + 1450

    await user.click(
      within(cart).getByRole('button', { name: 'Decrease Daily wear cotton saree, sage' }),
    );
    expect(within(cart).getByText('₹2,440')).toBeInTheDocument();

    await user.click(within(cart).getByRole('button', { name: 'Checkout' }));
    await user.clear(screen.getByRole('textbox', { name: 'Full name' }));
    await user.type(screen.getByRole('textbox', { name: 'Full name' }), 'Test Buyer');
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(screen.getByRole('heading', { name: 'Order placed' })).toBeInTheDocument();
    expect(screen.getByText(/Thank you, Test Buyer/)).toHaveTextContent('₹2,440');
    expect(screen.getByText(/no payment was taken/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Continue shopping' }));
    expect(screen.getByRole('button', { name: /Cart \(0\)/ })).toBeInTheDocument();
  });

  it('filters by category', async () => {
    const user = userEvent.setup();
    render(<StoreDemo config={store} />);
    await user.click(screen.getByRole('button', { name: 'Silk' }));
    expect(screen.getByRole('status')).toHaveTextContent('3 products');
  });
});

describe('BookingDemo', () => {
  it('books a visit step by step, blocks taken slots, and can cancel', async () => {
    const user = userEvent.setup();
    render(<BookingDemo config={clinic} />);
    await user.click(screen.getByRole('radio', { name: /Dental check-up/ }));
    expect(screen.getByRole('combobox', { name: 'Doctor' })).toHaveValue('Dr. Priya S.');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    const times = within(screen.getByRole('group', { name: 'Pick a time' })).getAllByRole('button');
    expect(times.some((b) => (b as HTMLButtonElement).disabled)).toBe(true);
    const free = times.find((b) => !(b as HTMLButtonElement).disabled)!;
    await user.click(free);
    expect(free).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    await user.click(screen.getByRole('button', { name: 'Confirm appointment' }));
    expect(
      screen.getByRole('heading', { name: 'Your appointment is confirmed' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Dr. Priya S.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cancel booking BK-2040' }));
    expect(screen.getByText('No bookings yet.')).toBeInTheDocument();
  });
});

describe('AdminDemo', () => {
  it('signs in as Admin: sees revenue, updates and deletes orders', async () => {
    const user = userEvent.setup();
    render(<AdminDemo config={orders} />);
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByText('Signed in as Admin')).toBeInTheDocument();
    expect(screen.getByText('₹1,80,150')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Orders' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Status' }), 'New');
    expect(screen.getByRole('status')).toHaveTextContent('2 of 6 orders');
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Change status of ORD-1042' }),
      'Packed',
    );
    expect(screen.getByRole('status')).toHaveTextContent('1 of 6 orders');
    await user.click(screen.getByRole('button', { name: 'Delete ORD-1041' }));
    expect(screen.getByRole('status')).toHaveTextContent('0 of 5 orders');

    await user.click(screen.getByRole('button', { name: /Notifications \(3\)/ }));
    await user.click(screen.getByRole('button', { name: 'Mark all as read' }));
    expect(screen.getByRole('button', { name: /Notifications \(0\)/ })).toBeInTheDocument();
  });

  it('signs in as Staff: revenue is restricted and nothing can be deleted', async () => {
    const user = userEvent.setup();
    render(<AdminDemo config={orders} />);
    await user.click(screen.getByRole('radio', { name: /Staff/ }));
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByText('Restricted')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Orders' }));
    await user.type(screen.getByRole('searchbox', { name: 'Search orders' }), 'murugan');
    expect(screen.getByRole('status')).toHaveTextContent('1 of 6 orders');
    expect(screen.queryByRole('button', { name: /^Delete/ })).not.toBeInTheDocument();
    expect(screen.queryByText('₹5,600')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(screen.getByRole('heading', { name: 'Sign in to OrderDesk' })).toBeInTheDocument();
  });
});

describe('ChatbotDemo', () => {
  it('streams an answer from the help file and raises a ticket for the unknown', async () => {
    const user = userEvent.setup();
    render(<ChatbotDemo config={support} />);
    expect(screen.getByText(/No AI model is connected/)).toBeInTheDocument();
    const log = screen.getByRole('log', { name: 'Conversation' });

    await user.click(screen.getByRole('button', { name: 'What is your return policy?' }));
    expect(
      await within(log).findByText(/within 5 working days of pickup\./, {}, { timeout: 4000 }),
    ).toBeInTheDocument();

    await user.type(screen.getByRole('textbox', { name: 'Your question' }), 'Do you sell chairs?');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(
      await within(log).findByText(/a person will reply to you\./, {}, { timeout: 4000 }),
    ).toHaveTextContent(/SUP-\d+/);
  });
});
