import type { ChatbotConfig } from '../ChatbotDemo';
import type { DemoMeta } from '../catalog';

/** Five assistants on the chat engine. Each answers only from the small invented help file given here. */
export const ASSISTANTS: (DemoMeta & { config: ChatbotConfig })[] = [
  {
    id: 'ai-store-support',
    industry: 'retail',
    name: 'Store support assistant',
    summary: 'Answers delivery, returns and payment questions for an online shop.',
    config: {
      brand: 'ShopHelp',
      icon: '🛍️',
      theme: {
        brand: '#047857',
        bg: '#f0faf5',
        surface: '#ffffff',
        ink: '#0d2b20',
        accent: '#d5f0e3',
      },
      greeting:
        'Hello! I answer questions about orders, delivery, returns and payments. How can I help?',
      help: [
        {
          keys: ['deliver', 'shipping', 'ship', 'arrive', 'long'],
          text: 'Orders are dispatched within 2 working days. Delivery inside Tamil Nadu takes 2 to 4 days, and 5 to 7 days elsewhere in India.',
        },
        {
          keys: ['return', 'refund', 'exchange', 'replace'],
          text: 'You can return an unused item within 7 days of delivery. Refunds go back to the original payment method within 5 working days of pickup.',
        },
        {
          keys: ['pay', 'payment', 'upi', 'card', 'cod', 'cash'],
          text: 'We accept UPI, debit and credit cards, and cash on delivery for orders under ₹10,000.',
        },
        {
          keys: ['track', 'status', 'where'],
          text: 'Open "My orders" and choose the order to see its live status. You also get an SMS with a tracking link when it ships.',
        },
      ],
      suggestions: [
        'How long does delivery take?',
        'What is your return policy?',
        'Do you have a branch in Chennai?',
      ],
      handover: 'raised a support ticket',
    },
  },
  {
    id: 'ai-clinic-desk',
    industry: 'healthcare',
    name: 'Clinic front-desk assistant',
    summary: 'Answers timings, fees and booking questions for a clinic. Gives no medical advice.',
    config: {
      brand: 'Nalam Desk',
      icon: '🩺',
      theme: {
        brand: '#0f766e',
        bg: '#effaf8',
        surface: '#ffffff',
        ink: '#0f2f2c',
        accent: '#cdeee9',
      },
      greeting:
        'Hello! I can help with clinic timings, fees and appointments. I cannot give medical advice.',
      help: [
        {
          keys: ['timing', 'open', 'hour', 'sunday'],
          text: 'The clinic is open Monday to Saturday, 9:30 am to 1 pm and 4 pm to 8 pm. We are closed on Sundays.',
        },
        {
          keys: ['fee', 'cost', 'charge', 'price', 'much'],
          text: 'A general consultation is ₹300. Dental check-ups are ₹500 and skin consultations are ₹600.',
        },
        {
          keys: ['book', 'appointment', 'slot', 'visit'],
          text: 'You can book from the "Book a visit" page: choose the service, doctor, date and a free time slot.',
        },
        {
          keys: ['report', 'result', 'lab', 'test'],
          text: 'Lab reports are ready within 24 hours and are sent to your registered phone number.',
        },
      ],
      suggestions: [
        'What are your timings?',
        'How much is a consultation?',
        'Which tablet is good for a headache?',
      ],
      handover: 'passed your question to the front desk',
    },
  },
  {
    id: 'ai-property-enquiry',
    industry: 'realEstate',
    name: 'Property enquiry assistant',
    summary: 'Answers buyers on homes, plots, site visits and loans for a property agency.',
    config: {
      brand: 'HomeFinder',
      icon: '🏡',
      theme: {
        brand: '#1e3a5f',
        bg: '#f4f7fa',
        surface: '#ffffff',
        ink: '#14263b',
        accent: '#dbe7f3',
      },
      greeting:
        'Hello! Tell me what kind of home you are looking for, or ask about visits and loans.',
      help: [
        {
          keys: ['2 bhk', '3 bhk', 'apartment', 'flat'],
          text: 'We have 2 BHK apartments from ₹48 lakh and 3 BHK apartments from ₹72 lakh, in Fairlands and Hasthampatti.',
        },
        {
          keys: ['villa', 'house', 'independent'],
          text: 'Independent and duplex villas start at ₹95 lakh, in gated layouts with a garden.',
        },
        {
          keys: ['plot', 'land'],
          text: 'DTCP-approved plots start at ₹18 lakh for 1,200 sq ft in Omalur.',
        },
        {
          keys: ['loan', 'emi', 'bank', 'finance'],
          text: 'We assist with home loans at partner banks. Bring identity proof, six months of bank statements and income proof.',
        },
        {
          keys: ['visit', 'show', 'view'],
          text: 'Site visits are free. Share a date and time and an agent will pick you up.',
        },
      ],
      suggestions: [
        'Do you have 2 BHK apartments?',
        'Can you help with a loan?',
        'Is there a school nearby?',
      ],
      handover: 'passed your question to an agent',
    },
  },
  {
    id: 'ai-restaurant-orders',
    industry: 'food',
    name: 'Restaurant assistant',
    summary: 'Answers menu, timing and party-order questions for a restaurant.',
    config: {
      brand: 'TableTalk',
      icon: '🍛',
      theme: {
        brand: '#9a3412',
        bg: '#fff8f0',
        surface: '#ffffff',
        ink: '#3a1808',
        accent: '#fbe3c0',
      },
      greeting: 'Vanakkam! Ask me about the menu, timings, or party orders.',
      help: [
        {
          keys: ['menu', 'dosa', 'idli', 'meals', 'special'],
          text: 'Today we have ghee roast dosa (₹90), idli and vada (₹70), pongal (₹80) and full meals (₹160).',
        },
        {
          keys: ['timing', 'open', 'close', 'hour'],
          text: 'We are open every day from 7 am to 10 pm.',
        },
        {
          keys: ['party', 'catering', 'bulk', 'function'],
          text: 'We take party orders from 25 to 500 plates. Please order two days ahead.',
        },
        {
          keys: ['deliver', 'takeaway', 'parcel'],
          text: 'Takeaway is available all day. Home delivery is within 5 km for orders above ₹300.',
        },
        {
          keys: ['vegetarian', 'jain'],
          text: 'The whole menu is vegetarian. Jain preparations are available on request.',
        },
      ],
      suggestions: [
        'What is on the menu today?',
        'Do you take party orders?',
        'Can I park a bus there?',
      ],
      handover: 'passed your question to the manager',
    },
  },
  {
    id: 'ai-hr-policy',
    industry: 'services',
    name: 'HR policy assistant',
    summary: 'Answers staff questions on leave, payroll and holidays from the company handbook.',
    config: {
      brand: 'PolicyPal',
      icon: '📒',
      theme: {
        brand: '#4338ca',
        bg: '#f3f4ff',
        surface: '#ffffff',
        ink: '#1b1a4b',
        accent: '#e0e2ff',
      },
      greeting: 'Hi! I answer questions from the employee handbook: leave, payroll and holidays.',
      help: [
        {
          keys: ['casual', 'leave', 'sick', 'medical'],
          text: 'You have 12 casual leaves and 10 medical leaves a year. Medical leave over two days needs a certificate.',
        },
        {
          keys: ['credited', 'payroll', 'payslip', 'payday'],
          text: 'Salaries are credited on the last working day of the month. Payslips are in the employee app under "Pay".',
        },
        {
          keys: ['holiday', 'festival', 'pongal', 'diwali'],
          text: 'There are 12 public holidays this year. The full list is in the employee app under "Calendar".',
        },
        {
          keys: ['wfh', 'from home', 'remote'],
          text: 'Work from home is allowed up to two days a week with your manager’s approval.',
        },
      ],
      suggestions: [
        'How many casual leaves do I have?',
        'When is salary credited?',
        'Can I get a laptop upgrade?',
      ],
      handover: 'passed your question to the HR team',
    },
  },
];
