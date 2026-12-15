import type { ProfileTranslation } from '../profile'

export const profileEn: ProfileTranslation = {
  name: 'Chen Cheng',
  headline: 'AI Agent Engineer | Frontend Tech Lead · Full-Stack Delivery',
  headlineEn: 'AI Agent Engineer / Frontend Tech Lead',
  summary: [
    'I have over ten years of frontend and full-stack development experience and have led teams of 4–8 over multiple years. At Meican I led development of the internal AI chat tool in 2024 and began building the console operations agent in early 2025. I independently built the multi-agent workspace frontend, its local orchestration service, and Telliary, my voice capture app.',
    'Earlier roles covered end-to-end ownership across clients, services, databases, and deployment; later work focused on architecture and core development for large operations consoles, business SDKs, cross-platform applications, and internal platforms. React is my primary stack, complemented by hands-on Vue, Node.js, Python, PHP, Go, Swift, database, container, and deployment experience.',
  ],
  availability:
    'Currently considering AI Agent engineering, Full Stack Engineer, and frontend opportunities.',
  strengths: [
    'Build agents for knowledge retrieval, business operations, and multi-agent workflows using retrieval-augmented generation (RAG), tool calling, structured output, and human confirmation.',
    'Taking over, analyzing, incrementally migrating, and modernizing large B2B systems.',
    'In 2015 I developed a React frontend for a part-time travel project. In 2017 I was lead desktop and full-stack developer at a frontend-tool startup. At Baidu I led design and development of the spatial statistics system. Concurrent projects included React Native clients and PHP and Python services. Recent projects use AG-UI, A2UI, and SwiftUI.',
    'Hard problems: element targeting in stacked layers, SSE chunking and dropped streams, interrupt resumption, browser compatibility, and production stability.',
    'Design and development of React systems, micro-frontends, reusable components, and business SDKs.',
    'Long-term leadership of frontend teams of 4–8, including requirements breakdown, technical design, code review, and cross-team collaboration.',
  ],
  experience: [
    {
      company: 'Fintech company (name withheld)',
      role: 'Senior R&D Engineer',
      start: '2026.09',
      end: 'Present',
      period: '2026.09—Present',
      overview:
        'Independently built the workspace frontend and local orchestration service, defined the team’s A2UI card specification, and designed an MCP service for integration testing.',
      highlights: [
        {
          title: 'General-purpose intelligent workspace',
          bullets: [
            'Five-layer SSE pipeline: transport, framing, protocol adaptation, event reduction, and rendering. An AG-UI adapter turns run events, text chunks, and business results into sequenced internal events, and sub-agent output is written to one message by ownership.',
            'Business cards registered by type and version; confirmation steps bound to the original workflow and resumed after submission; voice input (AudioWorklet) and object-storage attachments.',
            'Exposed catalog discovery, card composition, and message replay as MCP tools. Frontend and agent developers can work on separate feature versions and inspect data bindings, rendering, and action payloads in the matching browser preview.',
            'Local orchestration service (Node.js): structured supervisor routing, up to three parallel sub-tasks sharing one cancellation signal, and output validated against a JSON Schema and an allow-list.',
          ],
        },
        {
          title: 'Business systems and collaboration',
          bullets: [
            'Module development, API integration, and legacy upgrades for financial business systems.',
            'Agent requirement reviews and hiring interviews.',
          ],
        },
      ],
    },
    {
      company: 'Meican',
      role: 'Frontend Lead',
      start: '2019.11',
      end: '2026.06',
      period: '2019.11—2026.06',
      overview:
        'Led the frontend team at Meican and owned architecture and core development for large operations consoles, cross-platform payments, business SDKs, and internal platforms.',
      highlights: [
        {
          title: 'AI chat and agent applications',
          bullets: [
            'Built an internal AI chat tool on open-source NextChat in 2024 and adapted its conversation features for Meican staff.',
            'Began building agent applications in early 2025. In the operations console prototype, the model generates JSON actions from the action graph and current page state. The frontend provides navigation, tab switching, and layered-page controls.',
            'Designed graph-driven E2E tests that generate natural-language requests and expected actions from page paths, then run them in the browser. Gaps found during regression inform graph updates and the next set of cases.',
            'Used reverse lookup in the action graph to generate replayable links to layered pages without their own routes.',
          ],
        },
        {
          title: 'Large consoles and architecture modernization',
          bullets: [
            'Took over and maintained a large operations console, gradually migrating legacy pages and extracting shared capabilities while the business continued to evolve.',
            'Designed a micro-frontend host that centralized navigation, authorization, and application loading while allowing business apps to develop, release, and roll back independently.',
            'Designed layered pages and state recovery so deep operations could be restored from the URL, reducing migration and cross-version compatibility issues.',
            'Resolved difficult browser compatibility, build and release, production stability, routing, and complex-interaction issues.',
          ],
        },
        {
          title: 'SDKs and shared modules',
          bullets: [
            'Packaged payments, analytics, resource-management, and finance pages as internal SDKs that consumers could integrate with a container and parameters.',
            'Unified inputs, outputs, process states, and error formats across Web and Mini Programs, keeping platform differences inside adapters.',
            'Initiated an operations-console design system and packaged common components, design tokens, and usage examples for reuse.',
          ],
        },
        {
          title: 'Team leadership and engineering quality',
          bullets: [
            'Led frontend teams of 4–8 over the long term: decomposed requirements, assigned work, set technical direction, reviewed code, and helped other teams solve technical problems.',
            'Introduced branch conventions, quality checks, automated builds, and release workflows to reduce rework in multi-person delivery.',
          ],
        },
      ],
    },
    {
      company: 'Baidu',
      role: 'Staff R&D Engineer',
      start: '2017.11',
      end: '2019.11',
      period: '2017.11—2019.11',
      overview:
        'Led five frontend engineers across complex SVG map-data operations, spatial statistics, and the Baijiahao article editor. Led the overall design, development, and ongoing iteration of the statistics project, covering Node.js / Python computation and PHP / Yii2 presentation of statistics.',
      highlights: [
        {
          title: 'Map operations, backend services, and spatial statistics',
          bullets: [
            'Contributed core work to complex map operations, delivering layered loading, spatial search, and editing for roads, tracks, GPS, and business annotations on an existing internal SVG map system.',
            'Led the overall design, development, and iteration of the statistics project. Initially implemented the calculations in Node.js, then migrated them to Python after encountering memory limitations. PHP / Yii2 handled presentation of statistics in the platform.',
            'Extended asynchronous QA, callback deduplication, and JSONB exception analysis in Python / PostgreSQL; correlated Elasticsearch count / search / scroll results with MySQL business data.',
          ],
        },
        {
          title: 'Baijiahao editor',
          bullets: [
            'Contributed to the long-term evolution of Baijiahao’s article editor, building business plugins on UEditor 1.4.3 and addressing selection, paste, toolbar-state, and multi-instance rich-text edge cases.',
            'Led the editor\'s internal open-source initiative, designed the overall plan and architecture modules, and led three engineers in developing the modules with support for React imports and browser-script integration.',
            'Wrote the plan and code to replace Baijiahao\'s production article editor with the internally open-sourced editor.',
          ],
        },
      ],
    },
    {
      company: 'Beijing Dujia Technology Co., Ltd.',
      demoLink: { path: '/demo?experience=poke-prototype-editor', label: 'Open the Poke prototype editor demo' },
      role: 'Lead Desktop App / Full-Stack Engineer',
      start: '2017.03',
      end: '2017.11',
      period: '2017.03—2017.11',
      overview:
        'Owned a high-fidelity prototyping editor, mobile preview, server integration, and commercial features for the public website.',
      highlights: [
        {
          title: '',
          bullets: [
            'Built a cross-platform desktop editor with core editing capabilities, an event system, and mobile preview.',
            'Designed and developed interaction among the desktop editor, mobile client, and backend services.',
            'Built the website homepage, project sharing, and paid features.',
          ],
        },
      ],
    },
    {
      company: 'Sanya Wangwang Information Technology Co., Ltd.',
      role: 'Head of Engineering',
      start: '2015.08',
      end: '2017.03',
      period: '2015.08—2017.03',
      overview:
        'Led engineering across a React H5 client, Yii2 services, MySQL / Redis, and server deployment and maintenance.',
      highlights: [
        {
          title: '',
          bullets: [
            'Built the H5 client with React and Webpack and designed the frontend–backend API contract.',
            'Built Yii2, MySQL, and Redis services covering products, orders, guides, carts, users, authorization, and report exports.',
            'Provisioned servers and owned deployment and routine maintenance.',
          ],
        },
      ],
    },
    {
      company: 'Itrip',
      role: 'Senior Engineer',
      start: '2012.09',
      end: '2015.08',
      period: '2012.09—2015.08',
      overview:
        'Developed an overseas supplier console, a foundational flight database, and internal data systems.',
      highlights: [
        {
          title: '',
          bullets: [
            'Independently built an overseas supplier console covering orders, inventory, reporting, and data analysis.',
            'Built a flight database covering flights, aircraft types, airlines, and airports.',
            'Developed destination, analytics, and supplier systems for the main site.',
          ],
        },
      ],
    },
  ],
  education: [
    {
      degree: "Bachelor's degree",
      school: 'Hubei Normal University',
      major: 'Computer Science and Technology',
    },
  ],
  skills: [
    {
      label: 'AI / Agents',
      items: ['RAG', 'MCP', 'AG-UI', 'A2UI', 'LLM structured output', 'Prompt caching', 'Multi-agent orchestration', 'SSE', 'Claude Code / Codex'],
    },
    {
      label: 'Frontend',
      items: ['React', 'Redux', 'Vue', 'JavaScript', 'TypeScript', 'Webpack', 'Rollup', 'Next.js'],
    },
    {
      label: 'Backend and data',
      items: ['Node.js', 'Python', 'PHP', 'Go', 'MySQL', 'PostgreSQL', 'Redis', 'MongoDB'],
    },
    {
      label: 'Cross-platform and engineering',
      items: ['Electron', 'React Native', 'SwiftUI', 'Docker', 'Linux', 'Nginx', 'Elasticsearch (project experience)', 'Kafka (project experience)'],
    },
  ],
  selfEvaluation: [
    'I value clear, maintainable code and prefer direct, easy-to-understand implementations.',
    'At Meican I led the migration of legacy console pages in batches. Old and new entry points ran alongside each other so teams could keep releasing changes.',
    'I packaged payment, analytics, and finance pages as shared SDKs. Each console app can release and roll back independently.',
  ],
}
