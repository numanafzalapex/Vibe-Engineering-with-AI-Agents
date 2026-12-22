export type ProjectCategory =
  | 'Enterprise / ERP'
  | 'AI & Automation'
  | 'IoT & APIs'
  | 'HR & Learning';

export interface ProfileProject {
  id: string;
  title: string;
  shortTitle: string;
  organization: string;
  period: string;
  category: ProjectCategory;
  summary: string;
  problem: string;
  solution: string;
  impact: string;
  technologies: readonly string[];
  metric?: string;
}

export interface ExperienceRole {
  title: string;
  period: string;
  duration: string;
  location: string;
  overview: string;
  highlights: ReadonlyArray<{
    label?: string;
    detail: string;
  }>;
}

export interface ExperienceCompany {
  company: string;
  totalDuration?: string;
  roles: readonly ExperienceRole[];
}

export interface SkillGroup {
  id: string;
  title: string;
  description: string;
  skills: readonly string[];
}

export const PROFILE = {
  identity: {
    name: 'Numan Afzal',
    initials: 'NA',
    headline:
      'Full Stack Developer | Oracle APEX Certified Developer | Digital Transformation & AI Solutions Engineer',
    roleTags: [
      'Oracle APEX Certified Developer',
      'Digital Transformation',
      'AI & Agentic Coding',
    ],
    location: 'Faisalabad / Lahore, Pakistan',
    city: 'Faisalabad, Punjab, Pakistan',
    availability: 'Open to Enterprise & AI Transformation',
    phone: '0306 168 4555',
    phoneHref: 'tel:+923061684555',
    email: 'numanafzalapex@gmail.com',
    emailHref: 'mailto:numanafzalapex@gmail.com',
    linkedin: 'https://www.linkedin.com/in/numan-afzal',
    linkedinDisplay: 'linkedin.com/in/numan-afzal',
    ctaLine:
      "Let's connect if you're interested in enterprise transformation, scalable architecture, or building intuitive systems that make work smarter.",
  },
  summary: [
    'Certified Oracle APEX Developer with deep expertise in JavaScript, RESTful APIs, and enterprise-grade frontend design. Specializes in architecting and delivering scalable, user-centric platforms that streamline operations across departments and drive digital transformation.',
    'Skilled in Oracle EBS RTF report registration and concurrent program workflows, bridging legacy systems with modern interfaces. Passionate about process automation, AI-powered knowledge management, and crafting documentation that empowers users and decision-makers alike. Known for translating complex requirements into elegant, maintainable solutions.',
  ],
  highlights: [
    {
      value: '200+',
      label: 'Employees on LMS',
      detail: 'Modular learning, analytics & certificates',
    },
    {
      value: '60%',
      label: 'Faster Knowledge Retrieval',
      detail: 'RAG, GenAI & vector embeddings',
    },
    {
      value: '7',
      label: 'Career Roles',
      detail: 'Across enterprise, software & academia',
    },
    {
      value: '5',
      label: 'Certifications',
      detail: 'AI, Analytics, JS & Digital Marketing',
    },
  ],
  pillars: [
    {
      title: 'Enterprise Architecture',
      description:
        'Translating HR, planning, and operational policies into scalable database models, Oracle APEX apps, and resilient ERP workflows.',
    },
    {
      title: 'Process Automation',
      description:
        'Eliminating manual bottlenecks with automated approval pipelines, bulk Excel validation frameworks, and legacy Oracle EBS bridges.',
    },
    {
      title: 'AI & RAG Workflows',
      description:
        'Practicing Agentic Coding and integrating RAG with token-efficient vector embeddings for intelligent search and summarization.',
    },
    {
      title: 'Knowledge Enablement',
      description:
        'Authoring clear SOPs, technical documentation, user guides, and training materials that drive adoption across teams.',
    },
  ],
  topSkills: [
    'Enterprise Resource Planning (ERP)',
    'OpenAI Codex',
    'Scalable Web Applications',
  ],
  skillGroups: [
    {
      id: 'core-erp',
      title: 'Core & ERP',
      description:
        'Enterprise application platforms, relational modeling, and legacy ERP modernization.',
      skills: [
        'Enterprise Resource Planning (ERP)',
        'Oracle APEX',
        'SQL / PL/SQL',
        'Oracle E-Business Suite (RTF Reports & Concurrent Programs)',
        'Oracle Forms & Reports',
      ],
    },
    {
      id: 'web-integration',
      title: 'Web & Integration',
      description:
        'Responsive enterprise interfaces, dynamic APIs, and real-time hardware integration.',
      skills: [
        'Scalable Web Applications',
        'JavaScript',
        'RESTful APIs',
        'AJAX Callback Functions',
        'Interactive Grids',
        'Enterprise Frontend Design',
        'IoT Integration (Raspberry Pi)',
      ],
    },
    {
      id: 'ai-engineering',
      title: 'AI & Modern Engineering',
      description:
        'AI-assisted software delivery, retrieval-augmented workflows, and automation.',
      skills: [
        'Agentic Coding',
        'OpenAI Codex',
        'Claude Code',
        'RAG & Generative AI',
        'Token-Efficient Vector Embeddings',
        'AI-Powered Knowledge Management',
        'Process Automation',
      ],
    },
    {
      id: 'delivery-analytics',
      title: 'Delivery & Analytics',
      description:
        'End-to-end architecture, reliable data pipelines, and stakeholder enablement.',
      skills: [
        'System Architecture',
        'Database Modeling',
        'Data Analytics',
        'Excel Bulk Data Upload & Validation',
        'SOPs & Technical Documentation',
        'User Guides & Training Materials',
        'Stakeholder Collaboration',
      ],
    },
  ] satisfies SkillGroup[],
  projectCategories: [
    'All',
    'Enterprise / ERP',
    'AI & Automation',
    'IoT & APIs',
    'HR & Learning',
  ] as const,
  projects: [
    {
      id: 'pms-sapphire',
      title: 'Performance Management System (PMS)',
      shortTitle: 'PMS Architecture',
      organization: 'Sapphire Finishing Mills',
      period: 'Sep 2026 – Present',
      category: 'Enterprise / ERP',
      summary:
        'End-to-end architecture translating HR policies into database models and automated appraisal workflows.',
      problem:
        'Complex HR policies for planning, goal setting, evaluation, and appraisals needed a unified, maintainable enterprise platform instead of fragmented manual processes.',
      solution:
        'Architected a comprehensive PMS from the ground up — translating policy and business requirements into system architecture, database models, and end-to-end business workflows.',
      impact:
        'Established a structured digital foundation for automating performance planning, goal management, evaluation, and appraisal cycles across the organization.',
      technologies: [
        'System Architecture',
        'Database Modeling',
        'ERP Workflows',
        'HR Process Automation',
      ],
    },
    {
      id: 'plan-board',
      title: 'Production Planning & Machine Scheduling — Plan Board',
      shortTitle: 'Production Plan Board',
      organization: 'Sapphire Finishing Mills',
      period: 'Sep 2026 – Present',
      category: 'Enterprise / ERP',
      summary:
        'Machine-wise job scheduling board delivering clearer resource allocation and production visibility.',
      problem:
        'Production scheduling and machine resource allocation lacked centralized visual coordination, creating planning friction across operations.',
      solution:
        'Designed and developed an interactive production Plan Board tailored to machine-wise job scheduling and resource visibility.',
      impact:
        'Improved operational visibility and enabled more structured production planning and scheduling decisions.',
      technologies: [
        'Enterprise Applications',
        'Scheduling Workflows',
        'Frontend Design',
        'Process Automation',
      ],
    },
    {
      id: 'bulk-upload',
      title: 'Enterprise Bulk Data Upload & Validation Framework',
      shortTitle: 'Bulk Data Upload',
      organization: 'Sapphire Finishing Mills',
      period: 'Sep 2026 – Present',
      category: 'Enterprise / ERP',
      summary:
        'Excel-based bulk upload module with validation, error handling, and data integrity checks.',
      problem:
        'Large-scale manual data entry was time-consuming and prone to inconsistencies across enterprise records.',
      solution:
        'Built an Excel-based Bulk Data Upload module incorporating multi-stage data validation, structured error handling, and integrity verification before ingestion.',
      impact:
        'Streamlined high-volume data onboarding, minimized inconsistencies, and eliminated repetitive manual entry inefficiencies.',
      technologies: [
        'Excel Upload Parsing',
        'Data Validation',
        'Error Handling',
        'SQL / Integrity Checks',
      ],
    },
    {
      id: 'rag-workflows',
      title: 'AI-Powered Knowledge Workflows (RAG & Vector Embeddings)',
      shortTitle: 'AI Knowledge & RAG',
      organization: 'Interloop Limited',
      period: 'Nov 2024 – Aug 2026',
      category: 'AI & Automation',
      metric: '60% faster retrieval',
      summary:
        'Integrated RAG, Generative AI, and token-efficient vector embeddings for intelligent search and summarization.',
      problem:
        'Finding accurate answers across growing internal documents and knowledge sources slowed down teams and decision-making.',
      solution:
        'Integrated Retrieval-Augmented Generation (RAG) and Generative AI featuring intelligent search, document summarization, and token-efficient vector embeddings.',
      impact:
        'Accelerated enterprise knowledge retrieval by 60% while keeping embedding and context usage efficient.',
      technologies: [
        'RAG',
        'Generative AI',
        'Vector Embeddings',
        'Intelligent Search',
        'Document Summarization',
      ],
    },
    {
      id: 'agentic-coding',
      title: 'Enterprise Application Development — Agentic Coding',
      shortTitle: 'Agentic Coding Workflows',
      organization: 'Sapphire Finishing Mills',
      period: 'Sep 2026 – Present',
      category: 'AI & Automation',
      summary:
        'Structured Agentic Coding workflows guiding AI agents to accelerate scalable, maintainable enterprise delivery.',
      problem:
        'Accelerating enterprise application delivery without sacrificing architecture consistency, code quality, or business alignment.',
      solution:
        'Defined repeatable Agentic Coding workflows — structuring tasks, guiding AI agents (such as OpenAI Codex and Claude Code), and rigorously reviewing generated code and outputs.',
      impact:
        'Increased delivery velocity for scalable enterprise solutions while safeguarding maintainability, workflow consistency, and business fit.',
      technologies: [
        'Agentic Coding',
        'OpenAI Codex',
        'Claude Code',
        'Code Review',
        'Enterprise Architecture',
      ],
    },
    {
      id: 'signal-track',
      title: 'Signal Track — IoT Water Flow REST API',
      shortTitle: 'Signal Track (IoT)',
      organization: 'Interloop Limited',
      period: 'Nov 2024 – Aug 2026',
      category: 'IoT & APIs',
      summary:
        'IoT-integrated RESTful API solution capturing real-time water flow data from Raspberry Pi devices.',
      problem:
        'Reliable, real-time water flow telemetry from physical Raspberry Pi devices needed to be ingested cleanly into enterprise systems.',
      solution:
        'Engineered RESTful APIs to receive, validate, and process live water-flow measurements directly from Raspberry Pi edge devices.',
      impact:
        'Enabled dependable automated IoT data collection to support operational monitoring and reporting.',
      technologies: [
        'RESTful APIs',
        'IoT Integration',
        'Raspberry Pi',
        'Oracle APEX',
        'SQL / PL/SQL',
      ],
    },
    {
      id: 'lms',
      title: 'Learning Management System (LMS)',
      shortTitle: 'Enterprise LMS',
      organization: 'Interloop Limited',
      period: 'Nov 2024 – Aug 2026',
      category: 'HR & Learning',
      metric: '200+ employees',
      summary:
        'Modular training platform with enrollment, progress tracking, analytics dashboards, and certificates.',
      problem:
        'Coordinating employee training, tracking completion, and issuing certificates across departments required a unified learning experience.',
      solution:
        'Delivered a modular LMS in Oracle APEX featuring enrollment management, progress tracking, executive-ready analytics dashboards, and automated certificate generation.',
      impact:
        'Supported 200+ employees with seamless self-service learning workflows and actionable training analytics.',
      technologies: [
        'Oracle APEX',
        'JavaScript',
        'SQL / PL/SQL',
        'Analytics Dashboards',
        'Certificate Generation',
      ],
    },
    {
      id: 'dpip',
      title: 'Digital Project Intake Platform (DPIP)',
      shortTitle: 'Project Intake (DPIP)',
      organization: 'Interloop Limited',
      period: 'Nov 2024 – Aug 2026',
      category: 'Enterprise / ERP',
      summary:
        'Project lifecycle platform covering intake, executive approvals, collaboration, and progress tracking.',
      problem:
        'Project proposals and executive governance lacked transparent intake tracking, approvals, and live status visibility.',
      solution:
        'Built end-to-end project lifecycle workflows encompassing digital intake, executive approvals, real-time collaboration, and progress dashboards.',
      impact:
        'Strengthened project governance and executive visibility with a clean, user-friendly enterprise UX.',
      technologies: [
        'Oracle APEX',
        'JavaScript',
        'Approval Workflows',
        'Executive Analytics',
      ],
    },
    {
      id: 'app-center',
      title: 'App Center — Enterprise Application Hub',
      shortTitle: 'App Center Hub',
      organization: 'Interloop Limited',
      period: 'Nov 2024 – Aug 2026',
      category: 'Enterprise / ERP',
      summary:
        'Centralized, visually intuitive dashboard unifying access to internal enterprise applications.',
      problem:
        'Employees navigated multiple disconnected internal tools, causing friction in daily workflows and discoverability.',
      solution:
        'Built a centralized Application Center dashboard bringing internal enterprise applications into a single, intuitive hub.',
      impact:
        'Simplified internal navigation, improved user experience, and boosted cross-departmental productivity.',
      technologies: [
        'Oracle APEX',
        'Enterprise Frontend Design',
        'JavaScript',
        'UX Architecture',
      ],
    },
    {
      id: 'service-desk',
      title: 'Service Desk & Task Management Platform',
      shortTitle: 'Service Desk',
      organization: 'Interloop Limited',
      period: 'Apr 2024 – Aug 2026',
      category: 'Enterprise / ERP',
      summary:
        'Dynamic task management platform enabling cross-functional service requests and faster resolution.',
      problem:
        'Interdepartmental service requests needed better assignment clarity, accountability, and turnaround tracking.',
      solution:
        'Contributed from Graduate Trainee stage and later enhanced service request assignment, tracking, and collaboration workflows in Oracle APEX.',
      impact:
        'Improved cross-functional collaboration and reduced overall resolution time across teams.',
      technologies: [
        'Oracle APEX',
        'SQL / PL/SQL',
        'JavaScript',
        'Workflow Automation',
      ],
    },
    {
      id: 'incident-change',
      title: 'Incident & Change Management Systems',
      shortTitle: 'Incident & Change Mgmt',
      organization: 'Interloop Limited',
      period: 'Apr 2024 – Aug 2026',
      category: 'Enterprise / ERP',
      summary:
        'Structured issue reporting, resolution, and change control workflows with validation and audit trails.',
      problem:
        'Operational resilience required traceable incident escalation and controlled change request approvals.',
      solution:
        'Implemented issue reporting, resolution, and change request workflows equipped with input validation, escalation paths, audit trails, and approval gates.',
      impact:
        'Strengthened operational resilience and structured governance over enterprise system changes.',
      technologies: [
        'Oracle APEX',
        'SQL / PL/SQL',
        'Audit Trails',
        'Validation & Approvals',
      ],
    },
    {
      id: 'klash-hierarchy',
      title: 'Organizational Hierarchy Chart & Inventory Store',
      shortTitle: 'Hierarchy & Inventory',
      organization: 'Klash Clothing',
      period: 'Sep 2023 – Dec 2023',
      category: 'Enterprise / ERP',
      summary:
        'AJAX-powered organizational hierarchy visualization, interactive grids, and inventory store modules.',
      problem:
        'Needed dynamic reporting, clear organizational structure visualization, and structured store inventory tooling inside Oracle APEX.',
      solution:
        'Led development of an Organizational Hierarchy Chart using AJAX callback functions, built dynamic forms/reports with interactive grids, initiated an Inventory Management Store project, and implemented a Chart of Item form.',
      impact:
        'Enhanced data visualization, analysis, and day-to-day inventory workflow usability.',
      technologies: [
        'Oracle APEX',
        'AJAX Callbacks',
        'Interactive Grids',
        'JavaScript',
        'Data Visualization',
      ],
    },
  ] satisfies ProfileProject[],
  experience: [
    {
      company: 'Sapphire Finishing Mills',
      roles: [
        {
          title: 'Assistant Manager, Digital Transformation',
          period: 'September 2026 – Present',
          duration: '4 months',
          location: 'Lahore, Punjab, Pakistan',
          overview:
            'Driving enterprise application development, system architecture, and business process automation through innovative technology solutions.',
          highlights: [
            {
              label: 'Enterprise Application Development – Agentic Coding',
              detail:
                'Practicing Agentic Coding to accelerate scalable enterprise application development by defining workflows, structuring tasks, guiding AI agents, and reviewing generated code for quality, consistency, maintainability, and business alignment.',
            },
            {
              label: 'Performance Management System (PMS) – End-to-End Architecture',
              detail:
                'Architected a comprehensive PMS from the ground up, translating HR policies and business requirements into system architecture, database models, and end-to-end workflows for planning, goal management, evaluation, and appraisals.',
            },
            {
              label: 'Production Planning & Machine Scheduling – Plan Board',
              detail:
                'Designed and developed a production Plan Board to address scheduling and resource allocation challenges, enabling machine-wise job scheduling and improved operational visibility.',
            },
            {
              label: 'Enterprise Bulk Data Upload & Validation Framework',
              detail:
                'Developed an Excel-based Bulk Data Upload module to streamline large-scale data entry and eliminate manual inefficiencies, with data validation, error handling, and data integrity checks.',
            },
          ],
        },
      ],
    },
    {
      company: 'Interloop Limited',
      totalDuration: '2 years 5 months',
      roles: [
        {
          title: 'Oracle APEX Developer',
          period: 'November 2024 – August 2026',
          duration: '1 year 10 months',
          location: 'Faisalabad, Punjab, Pakistan',
          overview:
            'Driving Digital Transformation with Oracle APEX | Building Enterprise HR, LMS & AI-Powered Solutions. Led design, development, and enhancement of scalable enterprise applications using Oracle APEX, JavaScript, and RESTful APIs.',
          highlights: [
            {
              label: 'Learning Management System (LMS)',
              detail:
                'Delivered modular training, enrollment management, progress tracking, analytics dashboards, and certificate generation supporting 200+ employees.',
            },
            {
              label: 'Project Management (DPIP)',
              detail:
                'Developed project lifecycle workflows covering project intake, executive approvals, real-time collaboration, and progress tracking.',
            },
            {
              label: 'Application Center (App Center)',
              detail:
                'Built a centralized dashboard for internal applications to simplify navigation and improve productivity.',
            },
            {
              label: 'Performance & Goal Management',
              detail:
                'Developed workflows for KPI and competency evaluation, discussion, approval, and feedback.',
            },
            {
              label: 'Task Management / Service Desk',
              detail:
                'Enhanced service request assignment and tracking workflows, improving interdepartmental collaboration and reducing resolution time.',
            },
            {
              label: 'Incident & Change Management',
              detail:
                'Implemented issue reporting, resolution, and change request workflows with validation, escalation, audit trails, and approvals.',
            },
            {
              label: 'IoT Integration (Signal Track)',
              detail:
                'Engineered RESTful APIs to capture and process real-time water-flow data from Raspberry Pi devices.',
            },
            {
              label: 'AI-Powered Workflows',
              detail:
                'Integrated RAG and Generative AI for intelligent search, document summarization, and token-efficient vector embeddings, accelerating knowledge retrieval by 60%.',
            },
            {
              label: 'Knowledge Enablement & Collaboration',
              detail:
                'Authored SOPs, technical documentation, user guides, and training materials; partnered with senior leadership and cross-functional teams.',
            },
            {
              label: 'Oracle E-Business Suite (EBS)',
              detail:
                'Configured RTF reports and concurrent programs, bridging legacy enterprise systems with modern applications.',
            },
          ],
        },
        {
          title: 'Graduate Trainee Engineer',
          period: 'April 2024 – November 2024',
          duration: '8 months',
          location: 'Faisalabad District, Punjab, Pakistan',
          overview:
            "Selected for Interloop's competitive Graduate Trainee Program in the Corporate Applications division.",
          highlights: [
            {
              detail:
                'Trained extensively in Oracle APEX, SQL/PLSQL, and JavaScript for scalable application development.',
            },
            {
              detail:
                'Contributed to the HRIS team by enhancing employee data workflows and notification logic.',
            },
            {
              detail:
                'Supported development of the Service Desk platform (task assignment and tracking modules).',
            },
            {
              detail:
                'Participated in early-stage design and testing of the Incident Management System (input validation and escalation logic).',
            },
            {
              detail:
                'Documented SOPs and user guides for internal tools to improve onboarding and adoption.',
            },
          ],
        },
      ],
    },
    {
      company: 'BZsoftech',
      roles: [
        {
          title: 'Oracle APEX Developer',
          period: 'January 2024 – April 2024',
          duration: '4 months',
          location: 'Faisalabad, Punjab, Pakistan',
          overview:
            'Crafted reliable and innovative Oracle APEX applications aligned with diverse client and project requirements.',
          highlights: [
            {
              detail:
                'Contributed to the development of robust Oracle APEX software solutions tailored to diverse project requirements and client satisfaction.',
            },
          ],
        },
      ],
    },
    {
      company: 'Klash Clothing',
      roles: [
        {
          title: 'Oracle APEX Developer (Internship)',
          period: 'September 2023 – December 2023',
          duration: '4 months',
          location: 'Faisalabad, Punjab, Pakistan',
          overview:
            'Hands-on internship in Oracle APEX workspaces building dynamic content, forms, reports, and interactive grids.',
          highlights: [
            {
              label: 'Dynamic Content, Forms & Reports',
              detail:
                'Developed and implemented dynamic content, forms, and reports including interactive grids.',
            },
            {
              label: 'Organizational Hierarchy Chart',
              detail:
                'Led the design and development of an organizational hierarchy chart using AJAX callback functions.',
            },
            {
              label: 'Inventory Management Store Project',
              detail:
                'Initiated and contributed significantly to an inventory management store project.',
            },
            {
              label: 'Chart of Item Form',
              detail:
                'Designed and implemented a Chart of Item form to enhance data visualization and analysis.',
            },
          ],
        },
      ],
    },
    {
      company: 'National Textile University',
      roles: [
        {
          title: 'Teacher Assistant',
          period: 'October 2022 – January 2023',
          duration: '4 months',
          location: 'Faisalabad District, Punjab, Pakistan',
          overview: 'Academic support role assisting students and instruction.',
          highlights: [
            {
              detail:
                'Served as a Teacher Assistant for the Web Technologies course at National Textile University.',
            },
          ],
        },
      ],
    },
    {
      company: 'Masood Textile Mills Limited',
      roles: [
        {
          title: 'Database Developer',
          period: 'August 2022 – September 2022',
          duration: '2 months',
          location: 'Faisalabad, Punjab, Pakistan',
          overview: 'Foundational Oracle database and enterprise development experience.',
          highlights: [
            {
              detail:
                'Worked as an Oracle Developer and trained in SQL, PL/SQL, Oracle Forms, and Oracle Reports.',
            },
          ],
        },
      ],
    },
  ] satisfies ExperienceCompany[],
  certifications: [
    {
      title: 'Google Data Analytics Specialization',
      category: 'Analytics',
    },
    {
      title: 'Agentic AI Certified Foundations Associate',
      category: 'AI & Agents',
    },
    {
      title: 'Claude Academy: Claude Code 101',
      category: 'AI & Coding',
    },
    {
      title: 'JavaScript Algorithms and Data Structures',
      category: 'Software Engineering',
    },
    {
      title: 'The Fundamentals of Digital Marketing',
      category: 'Digital Strategy',
    },
  ],
  education: {
    institution: 'National Textile University',
    degree: "Bachelor's degree, Information Technology",
    period: 'October 2019 – August 2023',
    location: 'Faisalabad, Punjab, Pakistan',
  },
  starterPrompts: [
    "Summarize Numan's experience",
    'Tell me about his AI & RAG projects',
    'What Oracle APEX systems has he built?',
    'How can I contact Numan?',
  ],
} as const;

/**
 * Generates the canonical, strictly grounded text context fed to the AI chatbot
 * system prompt so UI content and assistant knowledge never drift apart.
 */
export function buildProfileSystemContext(): string {
  const { identity, summary, topSkills, skillGroups, certifications, education, experience, projects } =
    PROFILE;

  const lines: string[] = [
    `NAME: ${identity.name}`,
    `HEADLINE: ${identity.headline}`,
    `LOCATION: ${identity.city} (Current role in Lahore, Punjab, Pakistan)`,
    `PHONE: ${identity.phone}`,
    `EMAIL: ${identity.email}`,
    `LINKEDIN: ${identity.linkedin}`,
    '',
    'SUMMARY:',
    ...summary.map((p) => `- ${p}`),
    '',
    `TOP SKILLS: ${topSkills.join(', ')}`,
    '',
    'SKILL GROUPS:',
    ...skillGroups.map((g) => `- ${g.title}: ${g.skills.join(', ')}`),
    '',
    'CERTIFICATIONS (5):',
    ...certifications.map((c, i) => `${i + 1}. ${c.title}`),
    '',
    'EDUCATION:',
    `- ${education.institution} — ${education.degree} (${education.period})`,
    '',
    'EXPERIENCE (7 roles across 6 organizations):',
  ];

  for (const org of experience) {
    lines.push(
      `Company: ${org.company}${org.totalDuration ? ` (Total: ${org.totalDuration})` : ''}`
    );
    for (const role of org.roles) {
      lines.push(
        `  - ${role.title} | ${role.period} (${role.duration}) | ${role.location}`
      );
      lines.push(`    Overview: ${role.overview}`);
      for (const h of role.highlights) {
        lines.push(`    * ${'label' in h && h.label ? `${h.label}: ` : ''}${h.detail}`);
      }
    }
  }

  lines.push('', 'FEATURED PROJECTS:');
  for (const p of projects) {
    lines.push(
      `- ${p.title} (${p.organization}, ${p.category}${p.metric ? `, ${p.metric}` : ''}): ${p.summary} Tech: ${p.technologies.join(', ')}.`
    );
  }

  return lines.join('\n');
}
