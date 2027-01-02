import type { SiteConfig } from '../SiteDemo';
import type { DemoMeta } from '../catalog';

/** Six business websites on the site engine. Businesses, listings and figures are invented for the demos. */
export const SITES: (DemoMeta & { config: SiteConfig })[] = [
  {
    id: 'site-real-estate',
    industry: 'realEstate',
    name: 'Real estate website',
    summary: 'Property listings with type filter and search, and a site-visit request.',
    config: {
      brand: 'Skyline Homes',
      theme: {
        brand: '#1e3a5f',
        bg: '#f4f7fa',
        surface: '#ffffff',
        ink: '#14263b',
        accent: '#dbe7f3',
        font: 'display',
      },
      hero: {
        title: 'Find a home you will not outgrow',
        text: 'Verified apartments, villas and plots in Salem and Erode.',
        cta: 'Browse properties',
      },
      features: [
        {
          icon: '📋',
          title: 'Verified titles',
          text: 'Every listing is checked for clear ownership and approvals.',
        },
        { icon: '🏦', title: 'Loan assistance', text: 'We help with paperwork at partner banks.' },
        { icon: '🚗', title: 'Free site visits', text: 'Pick a time and we arrange the visit.' },
      ],
      catalogue: 'Properties',
      tags: ['Apartment', 'Villa', 'Plot'],
      items: [
        ['2 BHK apartment, Fairlands', 0, '₹48 L · 1,050 sq ft · ready to move', '🏢'],
        ['3 BHK apartment, Hasthampatti', 0, '₹72 L · 1,480 sq ft · 2nd floor', '🏬'],
        ['Independent villa, Kondalampatti', 1, '₹1.15 Cr · 2,200 sq ft · garden', '🏡'],
        ['Duplex villa, Perundurai road', 1, '₹95 L · 1,900 sq ft · gated', '🏠'],
        ['Residential plot, Omalur', 2, '₹18 L · 1,200 sq ft · DTCP approved', '📐'],
        ['Corner plot, Attur main road', 2, '₹26 L · 1,800 sq ft · east facing', '🧭'],
      ],
      itemAction: 'Request a visit',
      about: {
        text: 'Skyline Homes is a sample agency used to demonstrate a property website. A real build would show your own listings, photos and agents.',
        points: [
          'Listings you can add and edit yourself',
          'Photo galleries and map location per property',
          'Leads sent to your phone as they arrive',
        ],
        stats: [
          ['120+', 'Listings'],
          ['14', 'Localities'],
          ['9 yrs', 'In business'],
        ],
      },
      contact: {
        title: 'Request a site visit',
        button: 'Send request',
        success: 'An agent will call you to confirm a time.',
      },
    },
  },
  {
    id: 'site-construction',
    industry: 'realEstate',
    name: 'Construction company website',
    summary: 'A builder’s site with a project portfolio and a quote request.',
    config: {
      brand: 'Kattidam Builders',
      theme: {
        brand: '#b45309',
        bg: '#f6f5f3',
        surface: '#ffffff',
        ink: '#1f1b16',
        accent: '#f6e2c4',
        font: 'display',
      },
      hero: {
        title: 'Built on time, built to last',
        text: 'Homes, commercial buildings and interiors with a fixed-price contract.',
        cta: 'See our projects',
      },
      features: [
        {
          icon: '📐',
          title: 'Design and approval',
          text: 'Plans, 3D views and local body approvals handled for you.',
        },
        {
          icon: '🧱',
          title: 'Quality materials',
          text: 'Branded steel and cement, with test reports on request.',
        },
        {
          icon: '📆',
          title: 'Weekly updates',
          text: 'Site photos and progress every week until handover.',
        },
      ],
      catalogue: 'Projects',
      tags: ['Residential', 'Commercial', 'Interior'],
      items: [
        ['Two-storey home, Ammapet', 0, '2,400 sq ft · completed in 9 months', '🏠'],
        ['Farmhouse, Yercaud foothills', 0, '3,100 sq ft · stone and timber', '🏕️'],
        ['Textile showroom, Five Roads', 1, '6,000 sq ft · three floors', '🏬'],
        ['Clinic building, Mettur', 1, '4,200 sq ft · ramp access', '🏥'],
        ['Modular kitchen, Fairlands', 2, 'L-shaped · soft-close fittings', '🍳'],
        ['Office interior, Salem bypass', 2, '40 seats · two meeting rooms', '💼'],
      ],
      itemAction: 'Ask about this',
      about: {
        text: 'Kattidam Builders is a sample contractor used to demonstrate a construction website. A real build would show your own projects and photographs.',
        points: [
          'Project portfolio with before and after photos',
          'Cost estimator for a first budget',
          'Enquiries routed to your sales inbox',
        ],
        stats: [
          ['85', 'Projects'],
          ['12 yrs', 'Experience'],
          ['40', 'Team members'],
        ],
      },
      contact: {
        title: 'Request a quote',
        button: 'Send enquiry',
        success: 'Our engineer will call you within one working day.',
      },
    },
  },
  {
    id: 'site-school',
    industry: 'education',
    name: 'School and coaching website',
    summary: 'Courses with a level filter, and an admission enquiry.',
    config: {
      brand: 'Vidhya Academy',
      theme: {
        brand: '#1d4ed8',
        bg: '#f3f6ff',
        surface: '#ffffff',
        ink: '#172554',
        accent: '#fde68a',
        font: 'display',
      },
      hero: {
        title: 'Confident learners, one class at a time',
        text: 'Small batches, weekly tests and teachers who know every student.',
        cta: 'View courses',
      },
      features: [
        {
          icon: '👩‍🏫',
          title: 'Experienced teachers',
          text: 'Subject teachers with school board experience.',
        },
        {
          icon: '📝',
          title: 'Weekly tests',
          text: 'Marks and feedback shared with parents each week.',
        },
        { icon: '🚌', title: 'Safe transport', text: 'Pick-up and drop across the city.' },
      ],
      catalogue: 'Courses',
      tags: ['School', 'Entrance', 'Skills'],
      items: [
        ['Class 10 board preparation', 0, 'Maths, Science, Social · 6 days a week', '📗'],
        ['Class 12 Maths and Physics', 0, 'State board and CBSE batches', '📘'],
        ['NEET foundation', 1, 'Two-year programme with mock tests', '🧬'],
        ['JEE Main crash course', 1, '45 days · daily practice papers', '🧮'],
        ['Spoken English', 2, '3 months · evening batch', '🗣️'],
        ['Computer basics and typing', 2, '2 months · weekend batch', '⌨️'],
      ],
      itemAction: 'Enquire',
      about: {
        text: 'Vidhya Academy is a sample institute used to demonstrate an education website. A real build would show your own courses, faculty and results.',
        points: [
          'Course pages you can update each term',
          'Notice board and events',
          'Admission enquiries sent to your phone',
        ],
        stats: [
          ['1,200', 'Students'],
          ['35', 'Teachers'],
          ['15 yrs', 'Teaching'],
        ],
      },
      contact: {
        title: 'Admission enquiry',
        button: 'Send enquiry',
        success: 'Our office will call you with batch timings and fees.',
      },
    },
  },
  {
    id: 'site-manufacturing',
    industry: 'manufacturing',
    name: 'Manufacturing company website',
    summary: 'A product catalogue for buyers, with a request-for-quote form.',
    config: {
      brand: 'Precision Forge',
      theme: {
        brand: '#374151',
        bg: '#f3f4f6',
        surface: '#ffffff',
        ink: '#111827',
        accent: '#fde9b6',
        font: 'sans',
      },
      hero: {
        title: 'Components made to your drawing',
        text: 'Forged and machined parts for pumps, textile machinery and automobiles.',
        cta: 'View products',
      },
      features: [
        { icon: '⚙️', title: 'CNC machining', text: 'Turning and milling to tight tolerances.' },
        {
          icon: '🔍',
          title: 'Inspection reports',
          text: 'Dimensional and material reports with every batch.',
        },
        { icon: '🚚', title: 'On-time dispatch', text: 'Scheduled deliveries across South India.' },
      ],
      catalogue: 'Products',
      tags: ['Forged', 'Machined', 'Assemblies'],
      items: [
        ['Forged flange, carbon steel', 0, 'Sizes 2 to 12 inch · as per drawing', '🔩'],
        ['Connecting rod blank', 0, 'Alloy steel · batch of 500', '🛠️'],
        ['Pump shaft, stainless steel', 1, 'Ground finish · up to 1.2 m', '📏'],
        ['Gear blank, hobbed', 1, 'Module 2 to 6', '⚙️'],
        ['Textile spindle assembly', 2, 'Balanced and tested', '🧵'],
        ['Valve body sub-assembly', 2, 'Pressure tested to 25 bar', '🧪'],
      ],
      itemAction: 'Request a quote',
      about: {
        text: 'Precision Forge is a sample manufacturer used to demonstrate an industrial website. A real build would show your own products, plant and certifications.',
        points: [
          'Catalogue with specifications and drawings to download',
          'Certifications and client list pages',
          'Quote requests sent to your sales team',
        ],
        stats: [
          ['30,000', 'Sq ft plant'],
          ['18', 'CNC machines'],
          ['22 yrs', 'Experience'],
        ],
      },
      contact: {
        title: 'Request for quote',
        button: 'Send RFQ',
        success: 'Our sales engineer will reply with a quote.',
      },
    },
  },
  {
    id: 'site-agency',
    industry: 'creative',
    name: 'Digital agency website',
    summary: 'Service packages with a filter, and a consultation request.',
    config: {
      brand: 'PixelPulse',
      theme: {
        brand: '#6d28d9',
        bg: '#f7f5ff',
        surface: '#ffffff',
        ink: '#1e1545',
        accent: '#c8f5e6',
        font: 'display',
      },
      hero: {
        title: 'More enquiries, not just more clicks',
        text: 'Websites, search and social campaigns for local businesses.',
        cta: 'See our services',
      },
      features: [
        {
          icon: '🔎',
          title: 'Search first',
          text: 'Pages built to be found for what your customers type.',
        },
        {
          icon: '📈',
          title: 'Clear reports',
          text: 'One monthly page: enquiries, cost and what changes next.',
        },
        { icon: '🤝', title: 'No lock-in', text: 'Monthly plans you can stop at any time.' },
      ],
      catalogue: 'Services',
      tags: ['Web', 'Marketing', 'Creative'],
      items: [
        ['Business website', 0, 'Up to 8 pages · mobile friendly', '🖥️'],
        ['Online store', 0, 'Catalogue, cart and payments', '🛒'],
        ['Local SEO', 1, 'Google profile, reviews and local pages', '📍'],
        ['Social media management', 1, '12 posts a month on two platforms', '📣'],
        ['Logo and brand kit', 2, 'Logo, colours and stationery', '🎨'],
        ['Product photo editing', 2, 'Background removal and retouching', '📸'],
      ],
      itemAction: 'Ask for a proposal',
      about: {
        text: 'PixelPulse is a sample agency used to demonstrate a marketing website. A real build would show your own services, case studies and team.',
        points: [
          'Service pages with packages',
          'Case studies with results you choose to publish',
          'Consultation requests sent to your inbox',
        ],
        stats: [
          ['60+', 'Clients'],
          ['8', 'Specialists'],
          ['6 yrs', 'Running'],
        ],
      },
      contact: {
        title: 'Book a free consultation',
        button: 'Request a call',
        success: 'We will call you to fix a time.',
      },
    },
  },
  {
    id: 'site-restaurant',
    industry: 'food',
    name: 'Restaurant website',
    summary: 'A menu with category filter and search, and a catering enquiry.',
    config: {
      brand: 'Annam Kitchen',
      theme: {
        brand: '#9a3412',
        bg: '#fff8f0',
        surface: '#ffffff',
        ink: '#3a1808',
        accent: '#fbe3c0',
        font: 'serif',
      },
      hero: {
        title: 'Home-style meals, served on a banana leaf',
        text: 'South Indian tiffin and full meals, cooked fresh every day.',
        cta: 'See the menu',
      },
      features: [
        {
          icon: '🍛',
          title: 'Fresh every day',
          text: 'Nothing carried over; vegetables bought each morning.',
        },
        { icon: '🥡', title: 'Takeaway and catering', text: 'Party orders from 25 to 500 plates.' },
        { icon: '🕙', title: 'Open all week', text: '7 am to 10 pm, including Sundays.' },
      ],
      catalogue: 'Menu',
      tags: ['Tiffin', 'Meals', 'Drinks'],
      items: [
        ['Ghee roast dosa', 0, '₹90 · with three chutneys', '🥞'],
        ['Idli and vada set', 0, '₹70 · two idli, one vada', '🍘'],
        ['Pongal', 0, '₹80 · with sambar', '🍲'],
        ['Full meals', 1, '₹160 · unlimited rice and curries', '🍛'],
        ['Curd rice', 1, '₹70 · with pickle', '🍚'],
        ['Filter coffee', 2, '₹30 · fresh decoction', '☕'],
      ],
      itemAction: 'Order for a party',
      about: {
        text: 'Annam Kitchen is a sample restaurant used to demonstrate a food website. A real build would show your own menu, photographs and timings.',
        points: [
          'Menu and prices you can change yourself',
          'Table or catering requests',
          'Map, timings and phone number up front',
        ],
        stats: [
          ['70', 'Seats'],
          ['45', 'Dishes'],
          ['11 yrs', 'Serving'],
        ],
      },
      contact: {
        title: 'Catering enquiry',
        button: 'Send enquiry',
        success: 'We will call you with a menu and price per plate.',
      },
    },
  },
];
