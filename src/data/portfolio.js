export const identity = {
  brand: 'MELAT',
  concept: 'Beyond the Code',
  name: 'Melat Mulubrhan',
  shortMark: 'M.',
  title: 'Software Engineering Student at Adama Science and Technology University (ASTU)',
  location: 'Adama, Ethiopia',
  email: 'melhadiya10@gmail.com',
  phone: '+251978908014',
  phoneHref: 'tel:+251978908014',
  github: 'https://github.com/Melat-mulubrhan',
  githubHandle: 'github.com/Melat-mulubrhan',
  linkedin: 'https://linkedin.com/in/melat-mulubrhan-557605448',
  linkedinLabel: 'linkedin.com/in/melat-mulubrhan-557605448',
  marqueeItems: [
    'BEYOND THE CODE',
    'SOFTWARE ENGINEERING AT ASTU',
    'FULL-STACK ARCHITECTURE',
    'INTERACTIVE INTERFACES',
    'ADAMA · ETHIOPIA'
  ],
  roles: [
    'Software Engineering Student at ASTU',
    'Full-Stack Web Developer',
    'Interactive Interface Builder'
  ],
  heroIntro:
    'Software Engineering student at Adama Science and Technology University (ASTU) turning real-world ideas into clean interfaces, reliable APIs, and purposeful digital products.'
}

export const navigation = [
  { index: '01', label: 'Who I Am', href: '#about' },
  { index: '02', label: 'Journey', href: '#journey' },
  { index: '03', label: 'Work', href: '#projects' },
  { index: '04', label: 'Skills', href: '#skills' },
  { index: '05', label: 'Experience', href: '#experience' },
  { index: '06', label: 'Connect', href: '#contact' }
]

export const chapters = [
  { id: 'home', code: '00', title: 'PROLOGUE' },
  { id: 'about', code: '01', title: 'WHO I AM' },
  { id: 'journey', code: '02', title: 'MY JOURNEY' },
  { id: 'projects', code: '03', title: 'WHAT I BUILD' },
  { id: 'skills', code: '04', title: 'MY SKILLS' },
  { id: 'experience', code: '05', title: 'EXPERIENCE' },
  { id: 'contact', code: '06', title: "LET'S CONNECT" }
]

export const aboutContent = {
  lead: 'Code is the material. Usability, clarity, and structure are what outlive the syntax.',
  paragraphs: [
    'I am studying Software Engineering at Adama Science and Technology University (ASTU), building the engineering discipline behind how web software is structured, tested, and maintained.',
    'My work started with static HTML and CSS pages an early online CV and storefront layouts and evolved into building complete user flows with JavaScript, React, Node.js, Express, PHP, MongoDB, and MySQL.',
    'Whether designing a storefront cart, organizing a student enrollment database, or shaping multi-role restaurant workflows, my goal is to grow into a software engineer who ships thoughtful, dependable products from interface to server.'
  ],
  highlights: [
    { index: '01', label: 'Academic Track', value: 'B.Sc. Software Engineering · ASTU' },
    { index: '02', label: 'Core Craft', value: 'Full-Stack Web & Interface Systems' },
    { index: '03', label: 'Expected Graduation', value: '2028 · Adama, Ethiopia' }
  ]
}

export const journeyMilestones = [
  {
    id: 'foundations',
    step: '01',
    period: 'Web Foundations',
    tag: 'HTML · CSS · Bootstrap · JavaScript',
    title: 'First Interfaces & Pink Fashion',
    summary:
      'Started learning web development from scratch with semantic HTML, CSS grid layouts, and client-side JavaScript—shipping my first online CV and the multi-page Pink Fashion storefront.',
    artifact: 'Deployed Pink Fashion Store publicly on Netlify.',
    projectRef: 'pink-fashion'
  },
  {
    id: 'astu',
    step: '02',
    period: 'University · Expected 2028',
    tag: 'ASTU · Adama',
    title: 'Software Engineering at ASTU',
    summary:
      'Studying B.Sc. Software Engineering at Adama Science and Technology University, deepening my foundations in Java, object-oriented programming, databases, and software design principles.',
    artifact: 'Grounding hands on web development in formal engineering study.'
  },
  {
    id: 'fullstack-builds',
    step: '03',
    period: '2025 – 2026',
    tag: 'PHP · MySQL · Node.js · MongoDB',
    title: 'Full-Stack Databases & Commerce',
    summary:
      'Moved beyond static frontends into data driven web systems: built Summer Tutor using PHP and MySQL for student enrollment and admin review, and Nardis Shop with an Express and MongoDB order API.',
    artifact: 'Connected interactive interfaces to real relational and document databases.',
    projectRef: 'nardis-shop'
  },
  {
    id: 'goomel',
    step: '04',
    period: 'Ongoing Product',
    tag: 'React · Express · MongoDB',
    title: 'Architecting GooMel (MenuNova)',
    summary:
      'Developing a multi-restaurant QR menu, table ordering, and operations management platform spanning guest ordering menus, owner analytics dashboards, and platform admin directories.',
    artifact: 'Designing multi-role flows in React, Vite, Express, and MongoDB.',
    projectRef: 'goomel'
  },
  {
    id: 'beyond-code',
    step: '05',
    period: 'Present',
    tag: 'Astro · Preact · Three.js',
    title: 'Melat — Beyond the Code',
    summary:
      'Unifying my projects, technical foundations, and real product screenshots inside an expressive Astro, Preact, and Three.js portfolio.',
    artifact: 'Built for editorial clarity, motion craft, and accessibility.',
    projectRef: 'personal-portfolio'
  }
]

export const projects = [
  {
    id: 'goomel',
    name: 'GooMel',
    subtitle: 'Formerly MenuNova · Restaurant QR & Operations Platform',
    category: 'SaaS',
    status: 'Under Development',
    year: '2026',
    shortDescription:
      'A multi-restaurant QR menu, table ordering, and operations management platform connecting diners, owners, and platform admins.',
    technologies: ['React', 'Vite', 'Node.js', 'Express.js', 'MongoDB', 'QR Codes'],
    features: [
      'Table-specific digital menus with category filtering and search',
      'Restaurant onboarding, menu management, and QR code generation',
      'Owner analytics dashboard with peak-hour and top-selling item views',
      'Platform admin directory to inspect and manage registered restaurants'
    ],
    caseStudy: {
      overview:
        'GooMel (continued from MenuNova) helps restaurants bring dine-in menus online without printed menu friction. Guests scan a table QR link to browse dishes and submit orders, while restaurant teams manage menus, tables, payments, and operations from dedicated views.',
      architecture:
        'Built with a React + Vite single-page frontend communicating with an Express.js REST API and MongoDB data layer, separating guest menu flows from owner, staff, and platform admin routes.',
      highlights: [
        'Role-separated interfaces for customers, restaurant owners, kitchen/waiter staff, and admins',
        'Client-side QR generation and scanning workflows for table access and staff operations',
        'Interactive revenue and category analytics views built with data visualization components'
      ]
    },
    githubUrl: 'https://github.com/Melat-mulubrhan/Goomenu',
    liveUrl: null,
    liveNote: 'Backend API configured separately; live public demo link not listed.',
    screenshots: [
      {
        src: '/images/projects/goomel-menu.jpg',
        alt: 'GooMel customer table QR menu interface showing dish categories and search',
        caption: 'Customer Table Menu · Order & Collect'
      },
      {
        src: '/images/projects/goomel-landing.jpg',
        alt: 'MenuNova partner onboarding landing page for restaurants',
        caption: 'Partner Onboarding & Platform Overview'
      },
      {
        src: '/images/projects/goomel-analytics.png',
        alt: 'GooMel restaurant owner analytics dashboard view',
        caption: 'Restaurant Owner Analytics Dashboard'
      },
      {
        src: '/images/projects/goomel-admin.png',
        alt: 'GooMel platform administration directory of registered restaurants',
        caption: 'Platform Admin · Restaurant Directory'
      }
    ]
  },
  {
    id: 'nardis-shop',
    name: 'Nardis Shop',
    subtitle: "Nardi's · E-Commerce Storefront & Order API",
    category: 'Full-Stack',
    status: 'Completed',
    year: '2026',
    shortDescription:
      'An online cosmetics and skincare storefront featuring an interactive cart drawer, ETB catalog pricing, WhatsApp ordering, and an Express + MongoDB order backend.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB'],
    features: [
      'Curated product grid with badges, ETB pricing, and instant add-to-cart feedback',
      'Slide-over shopping cart drawer with live total calculation and item removal',
      'Order checkout form wired to Express.js and MongoDB for order persistence',
      'Direct WhatsApp ordering link alongside an admin orders overview page'
    ],
    caseStudy: {
      overview:
        "Nardis Shop (Nardi's) showcases skincare, haircare, and fragrance products in a luxury-inspired storefront tailored for local shoppers with Ethiopian Birr (ETB) pricing and fast WhatsApp or form-based ordering.",
      architecture:
        'A responsive HTML/CSS/JavaScript frontend paired with a Node.js and Express.js backend using Mongoose to store and retrieve customer orders from MongoDB.',
      highlights: [
        'Dynamic product rendering and dropdown synchronization directly from structured product data',
        'REST endpoints (POST /order and GET /orders) connecting customer checkout to the admin order view',
        'Dual ordering experience supporting both database-backed form submission and instant WhatsApp messaging'
      ]
    },
    githubUrl: 'https://github.com/Melat-mulubrhan/Nardi-s-shop',
    liveUrl: null,
    liveNote: 'Built with a local Express + MongoDB server; public live link not hosted.',
    screenshots: [
      {
        src: '/images/projects/nardis-catalog.jpg',
        alt: 'Nardis Shop product catalog displaying Cantu, Mielle, The Ordinary, and CeraVe items with ETB pricing',
        caption: 'Product Catalog & Interactive Cart Controls'
      },
      {
        src: '/images/projects/nardis-hero.png',
        alt: 'Nardis Shop hero banner reading Where Style Meets Elegance',
        caption: 'Storefront Hero & Navigation'
      },
      {
        src: '/images/projects/nardis-full.jpg',
        alt: 'Full-page view of Nardis Shop including hero, catalog, brand story, and order form',
        caption: 'Full Storefront Layout (Catalog, Story & Order Form)'
      }
    ]
  },
  {
    id: 'summer-tutor',
    name: 'Summer Tutor',
    subtitle: 'Summer Academy · Registration, Payment & Admin Portal',
    category: 'Full-Stack',
    status: 'Completed',
    year: '2026',
    shortDescription:
      'A web application for Grade 1–6 Maths and English summer program enrollment with multi-step registration, payment workflow, and an admin management dashboard.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL'],
    features: [
      'Multi-step student and parent registration workflow with validation',
      'Duplicate enrollment prevention at the MySQL schema level',
      'Payment flow supporting simulated CBE, E-Birr, and Abisiniya verification',
      'Session-protected admin login and dashboard with subject and payment filters'
    ],
    caseStudy: {
      overview:
        'Summer Tutor (Summer Academy) digitizes student registration for Maths and English summer classes (Grades 1–6), replacing manual sign-ups with an organized multi-step intake and administrative tracking tool.',
      architecture:
        'Multi-page HTML/CSS/JavaScript frontend communicating with PHP backend scripts and a MySQL relational schema (students and admins tables) using prepared statements.',
      highlights: [
        'Structured 4-step enrollment wizard covering student info, parent details, payment, and confirmation',
        'Relational SQL schema enforcing grade constraints (1–6), subject options, and unique registration keys',
        'Admin dashboard aggregating total, Maths, English, and combined registrations with status filtering'
      ]
    },
    githubUrl: 'https://github.com/Melat-mulubrhan/Summer-tutor',
    liveUrl: null,
    liveNote: 'PHP & MySQL application built for local/LAMP hosting.',
    screenshots: [
      {
        src: '/images/projects/summer-tutor-home.png',
        alt: 'Summer Tutor homepage introducing Maths and English summer programs for Grade 1-6 students',
        caption: 'Program Landing Page'
      },
      {
        src: '/images/projects/summer-tutor-register.png',
        alt: 'Summer Tutor four-step student registration form',
        caption: 'Multi-Step Student Registration Flow'
      },
      {
        src: '/images/projects/summer-tutor-admin.png',
        alt: 'Summer Tutor admin login interface with captcha verification',
        caption: 'Admin Authentication Portal'
      }
    ]
  },
  {
    id: 'pink-fashion',
    name: 'Pink Fashion',
    subtitle: "Girl's Shop · Online Fashion Boutique",
    category: 'Frontend',
    status: 'Live',
    year: '2025',
    shortDescription:
      'A responsive fashion storefront with dresses, shoes, bags, accessories, account pages, and an online collection.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Netlify'],
    features: [
      'Dedicated Home, Collection, About Us, Contact, and Sign Up pages',
      'Responsive navigation and four-category fashion collection',
      'Live product cards for dresses, shoes, bags, and accessories',
      'Sign-up prompt before continuing to the shopping experience',
      'Updated contact page with phone 0978809014 and email pinkshop515@gmail.com',
      'Live public deployment on Netlify'
    ],
    caseStudy: {
      overview:
        'Pink Fashion Store is a multi-page fashion storefront branded “Girl’s Shop.” The live site includes a welcome homepage and a collection page for dresses, shoes, bags, and accessories.',
      architecture:
        'Static multi-page frontend built with HTML, CSS, and client-side JavaScript, with Netlify hosting.',
      highlights: [
        'Catalog sections for Dresses, Shoes, Bags, and Accessories',
        'Multi-page navigation across Home, Collection, About Us, Contact, and Sign Up',
        'Responsive fashion catalog interface',
        'Publicly deployed live experience on Netlify'
      ]
    },
    githubUrl: 'https://github.com/Melat-mulubrhan/online-market',
    liveUrl: 'https://pink-shoping-store.netlify.app/',
    screenshots: [
      {
        src: '/images/projects/pink-fashion-collection.png?v=20261215-current',
        alt: 'Updated Pink Fashion Store collection page showing dresses, shoes, bags, and accessories',
        caption: 'Live Updated Collection'
      },
      {
        src: '/images/projects/pink-fashion-home.png?v=20261215-current',
        alt: 'Updated Pink Fashion Store homepage with Girl’s Shop navigation',
        caption: 'Live Updated Homepage'
      },
      {
        src: '/images/projects/pink-fashion-contact.png?v=20261215-contact',
        alt: 'Updated Pink Fashion Store contact page with current phone and email',
        caption: 'Updated Contact Details'
      }
    ]
  },
  {
    id: 'personal-portfolio',
    name: 'Personal Portfolio',
    subtitle: 'MELAT — Beyond the Code · Astro, Preact & Three.js Experience',
    category: 'Frontend',
    status: 'Live',
    year: '2026',
    shortDescription:
      'This portfolio—evolved from my first HTML CV into an interactive Astro, Preact, and Three.js editorial showcase with scroll-driven storytelling, dual themes, and a 3D developer universe.',
    technologies: ['Astro', 'Preact', 'Three.js', 'JavaScript', 'CSS', 'Vitest'],
    features: [
      'Original dark obsidian and warm ivory editorial art direction with light theme toggle',
      'Kinetic hero typography paired with an interactive pointer-reactive digital sculpture',
      'Animated chapter navigation, interactive journey rail, and masked case-study previews',
      'Client-side validated contact form backed by automated Vitest + Testing Library checks'
    ],
    caseStudy: {
      overview:
        'MELAT — Beyond the Code brings together my academic background at ASTU, my practical project work, and real interface screenshots inside an original, editorial-inspired Astro and Preact experience with Three.js environments.',
      architecture:
        'Astro and Preact frontend with Three.js 3D environments, CSS custom-property theming, and Vitest component tests.',
      highlights: [
        'Custom interactive hero architecture visual with reduced-motion and mobile fallbacks',
        'Verified test coverage across navigation, theme toggling, modal case studies, and contact validation',
        'Honest presentation of real repositories, actual screenshots, and verified skills'
      ]
    },
    githubUrl: 'https://github.com/Melat-mulubrhan',
    liveUrl: 'https://melat-mulubrhan.github.io/cv/',
    liveLabel: 'Early HTML CV',
    screenshots: [
      {
        src: '/images/projects/portfolio-preview.png',
        alt: 'Preview of Melat Mulubrhan React developer portfolio interface',
        caption: 'React & Vite Portfolio Interface'
      }
    ]
  }
]

export const skillCategories = [
  {
    id: 'frontend',
    number: '01',
    title: 'Frontend development',
    description: 'Structuring responsive layouts, accessible navigation, and interactive browser interfaces.',
    skills: ['HTML', 'CSS', 'Bootstrap', 'JavaScript', 'React', 'Vite', 'Responsive Design']
  },
  {
    id: 'backend',
    number: '02',
    title: 'Backend development',
    description: 'Building REST endpoints, handling form and order data, and wiring server-side workflows.',
    skills: ['Node.js', 'Express.js', 'PHP', 'REST APIs']
  },
  {
    id: 'languages',
    number: '03',
    title: 'Programming languages',
    description: 'Writing application logic across web, server, and university software engineering coursework.',
    skills: ['JavaScript', 'Java', 'PHP', 'SQL']
  },
  {
    id: 'databases',
    number: '04',
    title: 'Databases',
    description: 'Designing schemas, storing records, and querying both document and relational data.',
    skills: ['MongoDB', 'MySQL']
  },
  {
    id: 'tools',
    number: '05',
    title: 'Development tools',
    description: 'Version control, local testing, and day-to-day software engineering workflow tools.',
    skills: ['Git', 'GitHub', 'VS Code', 'Vitest']
  }
]

export const experiences = [
  {
    id: 'nardos-shop',
    period: '2026',
    role: 'Web Developer — E-Commerce Storefront & Order System',
    organization: "Nardos Shop (Nardi's Shop)",
    type: 'Storefront & Backend Delivery',
    summary:
      'Designed and built the complete web storefront and backend order workflow for Nardos / Nardi’s Shop, a local Ethiopian cosmetics, skincare, and fragrance brand.',
    responsibilities: [
      'Built a responsive product catalog showcasing skincare, haircare, and fragrance lines with ETB pricing and product badges.',
      'Implemented an interactive slide-over shopping cart with real-time item totals and instant add/remove feedback.',
      'Developed a Node.js, Express.js, and MongoDB backend (POST /order, GET /orders) to store customer orders and power an admin order-tracking view.',
      'Integrated direct WhatsApp order routing alongside the structured checkout form so customers can order through their preferred channel.'
    ],
    stack: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB']
  },
  {
    id: 'independent-dev',
    period: '2025 – Present',
    role: 'Independent Full-Stack & Frontend Developer',
    organization: 'Self-Directed Builds & ASTU Coursework',
    type: 'Software Engineering Practice',
    summary:
      'Continuously building practical web applications to connect Software Engineering theory at Adama Science and Technology University with real-world product workflows.',
    responsibilities: [
      'Engineered multi-role SaaS workflows in GooMel (MenuNova) covering customer table QR menus, restaurant owner analytics, and admin directories.',
      'Built full-stack CRUD and authentication flows using both JavaScript stacks (React, Node.js, Express, MongoDB) and PHP + MySQL (Summer Tutor).',
      'Practiced modular component architecture, client-side validation, responsive CSS systems, and automated UI testing with Vitest.'
    ],
    stack: ['React', 'Node.js', 'Express.js', 'PHP', 'MySQL', 'MongoDB', 'Java', 'Git & GitHub']
  }
]
