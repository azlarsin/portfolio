import base from '../agentResume.json'

export const agentResumeEn = {
  title: 'AI Agent Engineer',
  intro: [
    'Frontend and full-stack engineer since 2012. Led frontend teams at Baidu and Meican and started building enterprise AI applications in 2024.',
    'Designed the architecture for a multi-agent workspace, developed an agent for an operations console and built Telliary, a voice notebook with natural language search.',
  ],
  workspace: {
    name: 'Intelligent Workspace',
    role: 'Designed and built the chat UI, multi-agent orchestration and task scheduling services independently',
    architecture: {
      outcome: 'Designed the architecture for Workspace 2.0',
      protocols: [
        ['A2A', 'Agent communication'],
        ['AG-UI', 'Conversation events'],
        ['A2UI', 'UI rendering'],
      ],
    },
    items: [
      'Built task decomposition, routing and **parallel scheduling** in Node.js. Independent tasks return results as they finish and can be cancelled together. When options conflict, execution waits for the user’s choice.',
      'Implemented **context handoffs** between the coordinator and its agents. Each agent receives task goals, constraints and relevant conversation, retrieves earlier messages as needed and returns a summary and any decisions needed.',
      'Validated routing decisions against JSON Schema and an allowlist. Designed a **sandbox** to isolate selected agents from the coordinator.',
      'Defined the A2UI card specification and launched an **MCP service**. The client supports runtime component registration, on-demand mounting and dynamic styles. Developers can replay messages against a chosen version to verify bindings and interactions.',
      'Connected the coordinator to **five types of agents** in the first release. Built the Vue 3 and TypeScript chat UI to process AG-UI events over SSE and update text, progress and cards independently for each task within one reply.',
      'Bound confirmation cards to workflow steps so execution can resume after user input. Older cards are read-only to prevent duplicate submissions.',
    ],
  },
  agent: {
    name: 'Operations console agent',
    role: 'Design and core implementation · Internal prototype tested in a sandbox',
    items: [
      'Led development of an internal chat application based on NextChat in 2024. In early 2025, started building an agent that can find customers, switch tabs and open meal plans from a natural language request.',
      'Used Puppeteer to map actions and transitions across two versions of the console. The model picks available actions from the graph and returns JSON instructions for the client to execute.',
      'Scoped controls to the topmost layer to avoid selecting a button underneath. For pages without unique URLs, share links replay a sequence of actions from a base URL.',
      'Generated commands and expected routes from the graph, replayed them in a browser and compared screenshots. Updated graphs generate new end-to-end regression cases.',
    ],
  },
  platform: {
    name: 'Enterprise console architecture',
    role: 'Frontend architecture and team leadership',
    items: [
      'Led a team of **4–8 frontend engineers** through a phased migration. Shared page registration, overlay management and route restoration cut the time to build two comparable pages **from five working days to two**.',
      'Designed a micro-frontend host with independent releases and rollbacks. Packaged payments and analytics as SDKs shared by multiple business applications.',
    ],
  },
  skills: ['AI applications', 'Frontend and apps', 'Backend and data'].map(
    (label, index) => [label, index === 0
      ? 'Multi-agent orchestration, context management, structured output, tool calling, RAG, MCP, A2A, AG-UI, A2UI'
      : base.skills[index][1].replaceAll('、', ', ')],
  ),
  telliary: {
    name: base.telliary.name,
    role: 'Personal knowledge base and voice Q&A · Solo project',
    date: '2026.05 - Present',
    items: [
      'Implemented **on-device vector search** with an incremental SQLite index. Combined cosine similarity with keyword matches and linked answers to the original notes.',
      'Built **custom search rules** from natural language. Users can combine dates, tags, record types and task status, then save the filters as reusable views.',
      'Designed an extensible record model with server-defined categories and fields and modules that vary by content. Built SwiftUI clients for iPhone, Mac and Apple Watch and a Node.js model gateway.',
      'Built a **multi-agent test framework** that matches code changes to test cases, delegates unit and UI regression tests and checks individual results against test reports.',
    ],
  },
  router: {
    name: base.router.name,
    role: 'Model routing and task orchestration · Solo project',
    date: base.router.date,
    items: [
      'Designed a model router for **Codex, Gemini and Claude Code** that selects a model by task and development phase. Planning, coding and verification can use different models while retaining conversation history and tool results.',
    ],
  },
  baidu: [
    'Led **five frontend engineers** on map editing tools and designed the spatial statistics system. Moved calculations from Node.js to Python to address memory pressure, improved asynchronous quality checks and deduplicated callbacks.',
    'Led three engineers in modularizing the Baijiahao editor for internal reuse in React and plain web pages.',
  ],
  earlier: [
    'Built the Poke prototyping editor, including desktop editing, event handling, mobile previews and client-server interactions.',
    'Led development of a travel commerce platform with React, Yii2, MySQL and Redis, including server deployment and maintenance.',
    'Built a supplier console for orders, inventory and reporting, and helped develop a flight database.',
  ],
  commerce: {
    name: 'Mobile commerce system',
    role: 'Solo full-stack project',
    date: base.commerce.date,
    items: [
      'Developed Flutter clients for Android and iOS and delivered the Android version. Built the React console and Go order service, including WeChat Pay, callbacks and full and partial refunds. Deployed with Docker Compose.',
    ],
  },
  wallet: {
    name: base.wallet.name,
    role: 'Part-time technical advisor to a startup',
    date: base.wallet.date,
    items: [
      'Built the DApp WebView shell and wallet approvals for iOS and Android. Handled platform differences in script injection, navigation and callbacks. Contributed to the web app, backend APIs and blockchain event synchronization, and helped recruit engineers.',
    ],
  },
} satisfies typeof base
