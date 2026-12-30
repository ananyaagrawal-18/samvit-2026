/**
 * SAMVIT 2027 — Editable Event Configuration
 * ------------------------------------------
 * Update dates, venue, prize amounts, sponsor names, registration links,
 * and contact details in this single file. Every section reads from here.
 */

export const eventConfig = {
  brand: {
    name: 'SAMVIT',
    year: '2027',
    fullName: 'SAMVIT 2027',
    tagline: 'THINK BEYOND. BUILD THE IMPOSSIBLE.',
    eyebrow: 'INTERNATIONAL INNOVATION HACKATHON',
    heroSupport:
      'Where innovation meets intelligence. Where ideas transform into impact. A platform for creators, innovators and problem-solvers to build the future.',
    logoAlt: 'SAMVIT 2027 Emblem',
  },

  meta: {
    date: '20 FEB 2027 (TENTATIVE)',
    shortDate: '20 FEB · 6-HOUR SPRINT',
    duration: '6 HOURS',
    venue: '[AUDITORIUM / TECH PARK, CITY]',
    mode: 'IN-PERSON · ON-SITE SUMMIT',
    registrationStatus: 'REGISTRATIONS OPEN',
    registrationFee: '₹250 / TEAM',
    registrationDeadline: '[DD FEB]',
    teamSize: '2–4 MEMBERS',
    /**
     * Optional external registration URL (managed live from Admin Dashboard).
     */
    externalRegistrationUrl: '',
  },

  /**
   * Promotional Partner Payment & Registration Anchor
   * -------------------------------------------------
   * Currently defaults to Google placeholder until partner confirms.
   * Update live anytime from the Admin Dashboard (/admin).
   */
  partnerLink: {
    enabled: true,
    url: 'https://www.google.com',
    partnerName: 'Promotional Partner (Pending)',
    buttonLabel: 'Payment & Registration Portal',
    helperText:
      'Complete official registration and payment via our promotional partner portal. Partner link can be updated live in the Admin Dashboard.',
    /**
     * 'both'   -> Built-in tracker form + Partner Payment link anchor
     * 'direct' -> Every Register Now button opens the Partner Link directly
     * 'form'   -> Built-in team tracker form only
     */
    mode: 'both',
  },

  /**
   * Default admin login email hint (password is verified securely by Supabase Auth).
   */
  adminAuth: {
    email: 'ananya.agrawal231107@gmail.com',
  },

  about: {
    heading: 'MORE THAN JUST A HACKATHON',
    subheading: 'A convergence arena for engineers, designers, researchers, and founders.',
    paragraphs: [
      'SAMVIT brings together fearless builders to confront frontier challenges across artificial intelligence, healthcare, finance, and digital security. Every team enters with a hypothesis and leaves with a working prototype engineered under real-world constraints.',
      'Guided by industry architects, venture mentors, and technical judges, SAMVIT is designed with the precision and ambition of a global technology summit—where execution beats theory and bold ideas take tangible form.',
    ],
    pillars: [
      {
        code: '01',
        title: 'Frontier Engineering',
        desc: 'Tackle high-impact problem statements crafted with industry partners.',
      },
      {
        code: '02',
        title: 'Expert Mentorship',
        desc: '1:1 architecture reviews with principal engineers and domain leaders.',
      },
      {
        code: '03',
        title: 'Global Stage',
        desc: 'Pitch live prototypes before investors, executives, and technical juries.',
      },
    ],
    stats: [
      {
        id: 'participants',
        value: 200,
        suffix: '+',
        label: 'Participants',
        note: '[Editable Placeholder]',
      },
      {
        id: 'teams',
        value: 60,
        suffix: '+',
        label: 'Teams',
        note: '[Editable Placeholder]',
      },
      {
        id: 'hours',
        value: 6,
        suffix: 'H',
        label: 'Hours of Innovation',
        note: 'High-Intensity Sprint',
      },
      {
        id: 'statements',
        value: 20,
        suffix: '+',
        label: 'Problem Statements',
        note: '[Editable Placeholder]',
      },
    ],
  },

  domains: [
    {
      id: 'ai-ml',
      code: 'TRACK 01',
      title: 'AI & MACHINE LEARNING',
      shortTitle: 'AI & ML',
      accent: '#00E5FF',
      secondaryAccent: '#176BFF',
      glowRgba: 'rgba(0, 229, 255, 0.35)',
      summary:
        'Architect autonomous agents, multimodal reasoning systems, edge inference engines, and next-generation predictive intelligence.',
      focusAreas: [
        'Autonomous Multi-Agent Systems',
        'Multimodal LLMs & Edge AI',
        'Applied Computer Vision',
        'Responsible AI & Evaluation',
      ],
      challengeHint: 'Build intelligence that reasons, adapts, and creates measurable real-world leverage.',
    },
    {
      id: 'fintech',
      code: 'TRACK 02',
      title: 'FINTECH',
      shortTitle: 'FINTECH',
      accent: '#3B82F6',
      secondaryAccent: '#00E5FF',
      glowRgba: 'rgba(23, 107, 255, 0.38)',
      summary:
        'Reimagine programmable payments, fraud intelligence, decentralized rails, risk modeling, and inclusive financial infrastructure.',
      focusAreas: [
        'Real-Time Fraud Detection',
        'Cross-Border Payment Rails',
        'Algorithmic Risk & Credit',
        'Wealth Automation & Compliance',
      ],
      challengeHint: 'Design faster, safer, and radically transparent financial systems built for scale.',
    },
    {
      id: 'medtech',
      code: 'TRACK 03',
      title: 'MEDTECH & HEALTHCARE',
      shortTitle: 'MEDTECH',
      accent: '#00F0B5',
      secondaryAccent: '#00E5FF',
      glowRgba: 'rgba(0, 240, 181, 0.32)',
      summary:
        'Engineer clinical decision tools, connected diagnostics, accessible telehealth platforms, and precision digital health solutions.',
      focusAreas: [
        'Diagnostic Imaging & Triage',
        'Wearable Telemetry & IoMT',
        'Mental Health & Accessibility',
        'Interoperable Health Records',
      ],
      challengeHint: 'Compress detection time, elevate care equity, and empower clinicians with precision tools.',
    },
    {
      id: 'cybersecurity',
      code: 'TRACK 04',
      title: 'CYBERSECURITY',
      shortTitle: 'CYBERSEC',
      accent: '#8B5CF6',
      secondaryAccent: '#00E5FF',
      glowRgba: 'rgba(139, 92, 246, 0.38)',
      summary:
        'Defend critical infrastructure with zero-trust architectures, threat-hunting automation, cryptographic privacy, and resilient cloud defense.',
      focusAreas: [
        'Zero-Trust & Identity Security',
        'AI-Driven Threat Hunting',
        'Privacy-Preserving Cryptography',
        'Supply Chain & Cloud Defense',
      ],
      challengeHint: 'Outpace modern adversaries through autonomous defense and verifiable security primitives.',
    },
  ],

  timeline: [
    {
      phase: '01',
      title: 'Registration',
      date: 'Before 20 FEB',
      time: '[OPEN NOW]',
      tag: 'PRE-EVENT',
      description: 'Register your team of 2–4 members (₹250 per team) before slots fill up.',
    },
    {
      phase: '02',
      title: 'Team Formation',
      date: 'Before 20 FEB',
      time: '[CHECK-IN 08:30 AM]',
      tag: 'PRE-EVENT',
      description: 'Finalize squads of 2–4 innovators and align on your chosen problem track.',
    },
    {
      phase: '03',
      title: 'Opening Ceremony',
      date: '20 FEB (Tentative)',
      time: '09:00 AM IST',
      tag: 'EVENT DAY',
      description: 'Keynote address, unveiling of official problem statements, and rules briefing.',
    },
    {
      phase: '04',
      title: 'Hackathon Begins',
      date: '20 FEB (Tentative)',
      time: '09:30 AM IST',
      tag: '6H SPRINT',
      description: 'The 6-hour clock ignites. Teams architect, design, code, and build live prototypes.',
    },
    {
      phase: '05',
      title: 'Mentoring Sessions',
      date: '20 FEB (Tentative)',
      time: '12:00 PM IST',
      tag: 'CHECKPOINT',
      description: 'Focused 1:1 reviews with technical mentors, product leads, and domain experts.',
    },
    {
      phase: '06',
      title: 'Final Submission',
      date: '20 FEB (Tentative)',
      time: '03:30 PM IST',
      tag: 'CODE FREEZE',
      description: 'End of the 6-hour build sprint. Submit repository, pitch deck, and live demo.',
    },
    {
      phase: '07',
      title: 'Judging',
      date: '20 FEB (Tentative)',
      time: '04:00 PM IST',
      tag: 'EVALUATION',
      description: 'Live jury evaluations and finalist demos graded on innovation, impact, and execution.',
    },
    {
      phase: '08',
      title: 'Award Ceremony',
      date: '20 FEB (Tentative)',
      time: '05:30 PM IST',
      tag: 'FINALE',
      description: 'Crowning the champions of SAMVIT 2027, trophy presentation, and closing ceremony.',
    },
  ],

  prizes: {
    totalPool: '[₹X,XX,XXX]',
    items: [
      {
        id: 'second',
        rank: '02',
        place: 'SECOND PRIZE',
        label: '1st Runner-Up',
        amount: '[₹XX,XXX]',
        metal: 'silver',
        accent: '#CBD5E1',
        glow: 'rgba(203, 213, 225, 0.3)',
        perks: ['Metallic Silver Trophy', 'Cloud & API Credits', 'Industry Fast-Track Interview', 'Certificates of Excellence'],
        featured: false,
      },
      {
        id: 'first',
        rank: '01',
        place: 'FIRST PRIZE',
        label: 'Grand Champion',
        amount: '[₹X,XX,XXX]',
        metal: 'gold',
        accent: '#F5C451',
        glow: 'rgba(245, 196, 81, 0.38)',
        perks: ['Metallic Gold Champion Trophy', 'Incubation & Investor Pitch Access', 'Premium Cloud Credits', 'Global Summit Spotlight'],
        featured: true,
      },
      {
        id: 'third',
        rank: '03',
        place: 'THIRD PRIZE',
        label: '2nd Runner-Up',
        amount: '[₹XX,XXX]',
        metal: 'bronze',
        accent: '#E08E5A',
        glow: 'rgba(224, 142, 90, 0.3)',
        perks: ['Metallic Bronze Trophy', 'Developer Tooling Credits', 'Mentor Office Hours', 'Certificates of Excellence'],
        featured: false,
      },
    ],
  },

  sponsors: {
    titleTier: [
      { name: 'TITLE PARTNER', subtitle: 'Slot Available' },
    ],
    goldTier: [
      { name: 'GOLD PARTNER 01', subtitle: 'Logo Placeholder' },
      { name: 'GOLD PARTNER 02', subtitle: 'Logo Placeholder' },
      { name: 'GOLD PARTNER 03', subtitle: 'Logo Placeholder' },
    ],
    ecosystemTier: [
      { name: 'CLOUD PARTNER', subtitle: 'Logo Placeholder' },
      { name: 'DEV TOOLS PARTNER', subtitle: 'Logo Placeholder' },
      { name: 'AI INFRA PARTNER', subtitle: 'Logo Placeholder' },
      { name: 'SECURITY PARTNER', subtitle: 'Logo Placeholder' },
    ],
  },

  cta: {
    heading: 'YOUR IDEA COULD CHANGE EVERYTHING.',
    subheading:
      'Step into the arena. Assemble your team, push past conventional limits, and unveil a prototype the world remembers.',
  },

  contact: {
    institution: '[COLLEGE / INSTITUTION NAME PLACEHOLDER]',
    department: '[DEPARTMENT / INNOVATION CELL PLACEHOLDER]',
    address: '[Campus Address, City, State — PIN]',
    email: 'contact@samvit2027.edu',
    phone: '+91 [00000 00000]',
    coordinators: [
      { role: 'Lead Organizer', name: '[Coordinator Name]', contact: '+91 [00000 00001]' },
      { role: 'Sponsorship Lead', name: '[Coordinator Name]', contact: 'sponsors@samvit2027.edu' },
    ],
    socials: [
      { name: 'Instagram', handle: '@samvit2027', url: 'https://instagram.com' },
      { name: 'LinkedIn', handle: 'SAMVIT Hackathon', url: 'https://linkedin.com' },
      { name: 'X / Twitter', handle: '@samvit_2027', url: 'https://x.com' },
      { name: 'GitHub', handle: 'samvit-2027', url: 'https://github.com' },
    ],
    copyright: '© 2027 SAMVIT — [Institution Name Placeholder]. All rights reserved.',
  },

  navLinks: [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'domains', label: 'Domains' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'prizes', label: 'Prizes' },
    { id: 'sponsors', label: 'Sponsors' },
    { id: 'contact', label: 'Contact' },
  ],
};
