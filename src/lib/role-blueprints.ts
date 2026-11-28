import { AIQuestion } from "./types";

export interface RoleBlueprint {
  role: string;
  category: "Technical" | "Mixed Interview" | "Behavioral";
  defaultFocusAreas: string[];
  competencies: string[];
  promptGuidance: string;
  fallbackQuestions: Array<{
    question: string;
    category: "Technical" | "Behavioral" | "System Design";
    competency: string;
    expectedKeyPoints: string[];
    suggestedFollowUps: string[];
  }>;
}

export const ROLE_BLUEPRINTS: Record<string, RoleBlueprint> = {
  "Frontend Developer": {
    role: "Frontend Developer",
    category: "Technical",
    defaultFocusAreas: [
      "React & Component Architecture",
      "JavaScript & TypeScript Internals",
      "State Management & Asynchronous UI",
      "Web Performance & Core Web Vitals",
      "CSS, Tailwind & Accessibility (a11y)",
      "React Server Components & Hydration",
    ],
    competencies: [
      "React rendering lifecycle, hooks, and memoization",
      "Event loop, closures, prototypes, and asynchronous execution",
      "State management patterns, race conditions, and optimistic UI updates",
      "Core Web Vitals (LCP, INP, CLS) and runtime profiling",
      "Client vs server component boundaries in Next.js App Router",
    ],
    promptGuidance:
      "Focus heavily on browser rendering, modern React (including RSC), TypeScript type safety, CSS/Tailwind layouts, accessibility standards, and web performance optimization. Do NOT ask backend database schema or cloud infrastructure questions unless explicitly relevant to client integration.",
    fallbackQuestions: [
      {
        question:
          "Can you explain how React Server Components (RSC) differ from traditional Client-side Rendering (CSR), and how you decide where to place the client/server boundary?",
        category: "Technical",
        competency: "React Server Components & Hydration",
        expectedKeyPoints: [
          "Zero bundle size for server components",
          "Data fetching close to the source without waterfall requests",
          "Client components reserved for interactivity and browser APIs",
          "Hydration boundary trade-offs and serialization constraints",
        ],
        suggestedFollowUps: [
          "How do you handle passing server actions down to interactive client components?",
          "What happens if an unmemoized object is passed across the boundary?",
        ],
      },
      {
        question:
          "How do you diagnose and resolve a severe INP (Interaction to Next Paint) degradation caused by heavy main-thread JavaScript execution?",
        category: "Technical",
        competency: "Web Performance & Core Web Vitals",
        expectedKeyPoints: [
          "Breaking up long tasks using scheduler API or requestIdleCallback",
          "Optimizing React state updates with useTransition or useDeferredValue",
          "Profiling main thread flame charts in Chrome DevTools Performance tab",
          "Debouncing/throttling event listeners and offloading work to web workers",
        ],
        suggestedFollowUps: [
          "What is the difference between INP and the legacy FID metric?",
          "How do you measure real-user INP in production monitoring?",
        ],
      },
      {
        question:
          "Explain the JavaScript event loop: how do microtasks (Promises) and macrotasks (setTimeout, UI events) interact with the render queue?",
        category: "Technical",
        competency: "JavaScript Runtime Internals",
        expectedKeyPoints: [
          "Call stack execution to completion before event loop tick",
          "Microtask queue drained completely before next macrotask",
          "RequestAnimationFrame runs before style calculation and layout",
          "Starvation risks when recursively queuing microtasks",
        ],
        suggestedFollowUps: [
          "What is the output of nested Promise.resolve and setTimeout calls?",
          "How does queueMicrotask differ from Promise.resolve().then()?",
        ],
      },
      {
        question:
          "How would you architect state management in a large-scale frontend application with complex asynchronous dependencies and optimistic mutations?",
        category: "Technical",
        competency: "State Architecture & Async UI",
        expectedKeyPoints: [
          "Separation of server state (React Query/SWR) from client UI state",
          "Optimistic update rollback strategies on network failure",
          "Preventing stale closure bugs and race conditions in concurrent requests",
          "Normalized entity caches vs hierarchical component state",
        ],
        suggestedFollowUps: [
          "How do you handle aborting in-flight requests when a user rapidly navigates away?",
          "When is React Context insufficient compared to external stores?",
        ],
      },
      {
        question:
          "Tell me about a time you had a fundamental architectural disagreement with a senior backend engineer regarding API payload structure or client-side caching. How did you resolve it?",
        category: "Behavioral",
        competency: "Cross-Functional Collaboration & STAR Anecdotes",
        expectedKeyPoints: [
          "Concrete situation and technical trade-off description",
          "Data-driven demonstration of mobile bandwidth and latency impact",
          "Constructive compromise (e.g., BFF pattern, GraphQL, or selective sparse fieldsets)",
          "Measurable outcome and ongoing relationship building",
        ],
        suggestedFollowUps: [
          "What would you do differently if the backend team had strict deadline constraints?",
          "How did you document the agreed API contract?",
        ],
      },
    ],
  },

  "Backend Developer": {
    role: "Backend Developer",
    category: "Technical",
    defaultFocusAreas: [
      "API Design & REST/gRPC Contracts",
      "Database Indexing & Query Optimization",
      "Authentication, Authorization & RBAC",
      "Caching Strategies & Redis Patterns",
      "Concurrency, Queues & Distributed Systems",
      "System Reliability & Observability",
    ],
    competencies: [
      "RESTful principles, idempotency, HTTP status semantics, and versioning",
      "B-Tree and Hash indexing, execution plans, ACID transactions, and isolation levels",
      "JWT vs session cookies, OAuth2 token flows, and role-based access control",
      "Cache-aside, write-through, cache invalidation, and stampede prevention",
      "Message queues (Kafka, RabbitMQ, SQS), at-least-once delivery, and dead-letter queues",
      "Connection pooling, connection exhaustion, structured logging, and metrics",
    ],
    promptGuidance:
      "Focus strictly on backend architecture: APIs, SQL databases, transactions, indexing, caching with Redis, message queues (Kafka/RabbitMQ), concurrency, authentication, security, and scalability. Do NOT ask frontend CSS/HTML or React questions.",
    fallbackQuestions: [
      {
        question:
          "How do you design an idempotent payment processing API endpoint, and how do you ensure safety against duplicate submissions under high concurrency?",
        category: "Technical",
        competency: "API Design & Idempotency",
        expectedKeyPoints: [
          "Idempotency keys passed in HTTP headers (e.g. Idempotency-Key)",
          "Atomic database locks or unique constraints on idempotency key",
          "Redis distributed locks with short TTL during request processing",
          "Returning stored cached response for replayed keys without re-executing payment",
        ],
        suggestedFollowUps: [
          "What happens if a network timeout occurs while waiting for the downstream payment gateway?",
          "How do you handle expired idempotency keys?",
        ],
      },
      {
        question:
          "Explain how PostgreSQL B-Tree indexes work under the hood. When would an index scan be skipped by the query planner in favor of a sequential scan?",
        category: "Technical",
        competency: "Databases & Query Optimization",
        expectedKeyPoints: [
          "B-Tree structure, logarithmic search, and leaf page pointers",
          "Query planner cost model: random I/O vs sequential disk access",
          "High cardinality vs low cardinality column selectivity",
          "Non-sargable queries using functions on indexed columns (e.g. LOWER(name))",
        ],
        suggestedFollowUps: [
          "How does a composite index on (A, B) differ from separate indexes on A and B?",
          "What are partial and covering indexes, and when do you use them?",
        ],
      },
      {
        question:
          "Compare the four SQL transaction isolation levels (Read Uncommitted, Read Committed, Repeatable Read, Serializable). What anomalies does each level prevent?",
        category: "Technical",
        competency: "Database Transactions & ACID",
        expectedKeyPoints: [
          "Dirty reads prevented by Read Committed",
          "Non-repeatable reads prevented by Repeatable Read (MVCC snapshot isolation)",
          "Phantom reads and serialization anomalies handled by Serializable",
          "Write skew anomaly in Repeatable Read and how locks or Serializable resolve it",
        ],
        suggestedFollowUps: [
          "How does PostgreSQL implement Repeatable Read using MVCC?",
          "What is the performance overhead of Serializable isolation under high write concurrency?",
        ],
      },
      {
        question:
          "How do you design a robust caching layer using Redis for an e-commerce catalog? Address cache stampede (thundering herd), cache penetration, and cache avalanche.",
        category: "Technical",
        competency: "Distributed Caching & Redis",
        expectedKeyPoints: [
          "Cache stampede mitigation using mutex locks or probabilistic early expiration (XFetch)",
          "Cache penetration prevention with Bloom filters or caching null results with short TTL",
          "Cache avalanche mitigation via randomized jitter on TTLs",
          "Cache-aside pattern vs write-through trade-offs",
        ],
        suggestedFollowUps: [
          "How do you ensure consistency between Redis and the primary PostgreSQL database?",
          "What memory eviction policy do you configure when Redis hits maxmemory?",
        ],
      },
      {
        question:
          "Describe a production incident where a backend microservice experienced cascading failure or database connection pool exhaustion. How did you triage, mitigate, and postmortem it?",
        category: "Behavioral",
        competency: "Incident Response & Reliability Engineering",
        expectedKeyPoints: [
          "Clear root cause identification (e.g. slow query holding connection pool)",
          "Immediate mitigation (circuit breaking, connection limit tuning, shedding load)",
          "Observability telemetry used (p99 latency, active connections, Prometheus alerts)",
          "Blameless postmortem and permanent preventive safeguards added",
        ],
        suggestedFollowUps: [
          "How did you implement circuit breaking to prevent upstream service cascading?",
          "What alerting threshold would have detected the anomaly earlier?",
        ],
      },
    ],
  },

  "Full Stack Developer": {
    role: "Full Stack Developer",
    category: "Technical",
    defaultFocusAreas: [
      "Client-Server Architecture & API Contracts",
      "End-to-End Authentication & JWT/Sessions",
      "Database Schema Design & Migration",
      "Full-Stack State Synchronization",
      "Deployment, CI/CD & Environment Isolation",
      "System Performance & Latency Optimization",
    ],
    competencies: [
      "Full request lifecycle from browser DOM event to database commit",
      "Cross-tier authentication: secure cookie handling, CSRF protection, and SSR token exchange",
      "Schema design, relational normalization, and migration strategies without downtime",
      "Optimistic UI updates synchronized with server-side business rules",
      "Micro-frontends, BFF (Backend-for-Frontend) architectures, and full-stack debugging",
    ],
    promptGuidance:
      "Focus on the intersection of modern frontend (React/Next.js) and backend (Node.js/Go/Python, SQL databases, REST/GraphQL APIs, authentication, and deployment). Questions must test holistic end-to-end engineering.",
    fallbackQuestions: [
      {
        question:
          "Walk through the complete request lifecycle of a secure authenticated user action: from a button click in a React client component, through Next.js server actions, middleware token validation, to a PostgreSQL write with row-level security.",
        category: "Technical",
        competency: "Full-Stack Request Lifecycle",
        expectedKeyPoints: [
          "Client event handling and serialization across the wire",
          "Next.js middleware cookie verification and session refresh",
          "Server action validation, CSRF protections, and authorization checks",
          "Database transaction execution under authenticated tenant/user context",
        ],
        suggestedFollowUps: [
          "Where and how do you handle input validation to avoid repeating logic across tiers?",
          "How do you propagate structured database errors back to the UI gracefully?",
        ],
      },
      {
        question:
          "How do you implement secure, robust authentication in a modern Next.js App Router application using HTTP-only cookies, preventing both XSS token theft and CSRF attacks?",
        category: "Technical",
        competency: "Full-Stack Security & Authentication",
        expectedKeyPoints: [
          "HTTP-only, Secure, SameSite=Lax/Strict cookie configuration",
          "Never storing access tokens in localStorage where XSS can access them",
          "Handling server-side session refresh inside Next.js proxy/middleware",
          "CSRF token validation for state-changing mutations",
        ],
        suggestedFollowUps: [
          "How do you handle authenticating third-party API webhooks coming into your backend?",
          "What is the difference between session cookies and stateless JWT bearer tokens?",
        ],
      },
      {
        question:
          "How do you architect a database schema migration on a high-traffic table with tens of millions of rows without locking the table or causing downtime?",
        category: "Technical",
        competency: "Database Design & Zero-Downtime Migration",
        expectedKeyPoints: [
          "Expand-and-contract (parallel run) migration pattern",
          "Adding nullable columns or default values with safe PostgreSQL syntax",
          "Dual-writing from application code during transition phase",
          "Backfilling historical records in asynchronous batches, then dropping legacy column",
        ],
        suggestedFollowUps: [
          "Why is adding a column with a non-constant default dangerous in older PostgreSQL versions?",
          "How do you coordinate code deployments with database migrations?",
        ],
      },
      {
        question:
          "When building a dashboard with real-time updates (e.g. notifications or live collaborative data), how do you choose between WebSockets, Server-Sent Events (SSE), and Short/Long Polling?",
        category: "Technical",
        competency: "Real-Time Architecture & Trade-Offs",
        expectedKeyPoints: [
          "SSE simplicity for unidirectional server-to-client streaming over HTTP/2",
          "WebSockets overhead and stateful connection management for bidirectional traffic",
          "Polling battery/bandwidth cost vs ease of caching on standard CDN edge",
          "Connection scaling, load balancer sticky sessions, and reconnect backoff",
        ],
        suggestedFollowUps: [
          "How do you scale WebSockets horizontally across multiple container instances?",
          "How does HTTP/2 multiplexing benefit Server-Sent Events?",
        ],
      },
      {
        question:
          "Tell me about a challenging full-stack bug where the symptoms appeared on the frontend, but the actual root cause was buried in backend race conditions or database deadlocks. How did you isolate it?",
        category: "Behavioral",
        competency: "Full-Stack Debugging & Root Cause Analysis",
        expectedKeyPoints: [
          "Structured systematic debugging approach across the stack",
          "Correlating client network traces with backend server logs and database locks",
          "Reproduction in local or staging environment using concurrency simulation",
          "Permanent resolution (e.g. explicit row locking or atomic upsert) and regression test",
        ],
        suggestedFollowUps: [
          "What logging or telemetry would have shortened your investigation time?",
          "How did you verify that the fix did not degrade read performance?",
        ],
      },
    ],
  },

  "Software Engineer": {
    role: "Software Engineer",
    category: "Technical",
    defaultFocusAreas: [
      "Data Structures & Algorithmic Complexity",
      "Software Design Principles & Refactoring",
      "Concurrency, Threading & Resource Safety",
      "Testing Strategies & Code Maintainability",
      "System Architecture & Engineering Trade-Offs",
      "Complex Debugging & Problem Solving",
    ],
    competencies: [
      "Time and space complexity (Big-O), tree/graph traversals, and hash map mechanics",
      "SOLID design principles, modularity, composition over inheritance, and clean APIs",
      "Race conditions, thread safety, locks, semaphores, and memory leaks",
      "Unit, integration, and property-based testing; mocking vs stubbing",
      "Analyzing technical trade-offs between delivery speed, performance, and maintainability",
    ],
    promptGuidance:
      "Focus on core computer science foundations: data structures, algorithmic complexity, software engineering design patterns, code maintainability, concurrency, testability, and problem solving. Avoid framework-specific trivia.",
    fallbackQuestions: [
      {
        question:
          "How would you design an in-memory Least Recently Used (LRU) Cache with O(1) get and O(1) put time complexity? Explain the data structures chosen and how you handle capacity eviction.",
        category: "Technical",
        competency: "Data Structures & Complexity",
        expectedKeyPoints: [
          "Combination of Hash Map (for O(1) key lookup) and Doubly Linked List (for O(1) node relocation/eviction)",
          "Moving accessed node to the head of the linked list on get()",
          "Evicting from the tail when capacity limit is reached on put()",
          "Handling edge cases: updates to existing keys, capacity=1, and thread safety",
        ],
        suggestedFollowUps: [
          "How would you make this LRU cache thread-safe in a multi-threaded language?",
          "What is the difference between an LRU cache and an LFU (Least Frequently Used) cache?",
        ],
      },
      {
        question:
          "Explain the Open/Closed Principle and the Dependency Inversion Principle from SOLID. How do they directly improve code testability and decrease coupling in large codebases?",
        category: "Technical",
        competency: "Software Design & Architecture",
        expectedKeyPoints: [
          "Open for extension, closed for modification via polymorphism and interfaces",
          "High-level modules should not depend on low-level modules; both depend on abstractions",
          "Enabling dependency injection for clean unit testing without external network/disk mocks",
          "Concrete code example demonstrating refactoring tight coupling into interfaces",
        ],
        suggestedFollowUps: [
          "Can you over-engineer Dependency Inversion? When is a simple concrete class preferable?",
          "How does composition over inheritance relate to the Open/Closed Principle?",
        ],
      },
      {
        question:
          "What is the difference between concurrency and parallelism? How do deadlocks occur, and what are the four necessary Coffman conditions required for a deadlock to exist?",
        category: "Technical",
        competency: "Concurrency & Operating Systems",
        expectedKeyPoints: [
          "Concurrency is dealing with lots of things at once; parallelism is doing lots of things at once",
          "Coffman conditions: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait",
          "Strategies to prevent deadlocks: lock ordering, timeouts, or lock-free data structures",
          "Detecting deadlocks via wait-for graphs and resource allocation graphs",
        ],
        suggestedFollowUps: [
          "How does an optimistic concurrency model (CAS - Compare-And-Swap) work?",
          "What is a livelock, and how does it differ from a deadlock?",
        ],
      },
      {
        question:
          "When refactoring a critical legacy service that lacks unit tests, what strategy do you employ to ensure you introduce zero regressions while improving architecture?",
        category: "Technical",
        competency: "Code Quality & Refactoring Strategy",
        expectedKeyPoints: [
          "Characterization / Golden Master testing to snapshot current behavior before touching code",
          "Isolating boundaries using the Strangler Fig pattern",
          "Incremental refactoring steps backed by automated regression tests",
          "Observability and shadow traffic comparisons in production",
        ],
        suggestedFollowUps: [
          "How do you convince stakeholders that technical debt refactoring is worth dedicated sprint capacity?",
          "What metrics do you track to prove the refactoring succeeded?",
        ],
      },
      {
        question:
          "Tell me about a time you identified a critical performance bottleneck or memory leak in an existing codebase. Walk through how you profiled the system, discovered the root cause, and proved the resolution.",
        category: "Behavioral",
        competency: "Engineering Problem Solving & Profiling",
        expectedKeyPoints: [
          "Formulating hypotheses instead of guessing randomly",
          "Using memory heap snapshots, CPU flame graphs, or APM tools",
          "Pinpointing root cause (e.g. unclosed event listeners, quadratic loop, unindexed query)",
          "Measurable benchmarks showing before/after latency and memory consumption",
        ],
        suggestedFollowUps: [
          "How did you prevent similar bottlenecks from creeping into future PRs?",
          "What monitoring alert did you set up after fixing it?",
        ],
      },
    ],
  },

  "Data Analyst": {
    role: "Data Analyst",
    category: "Technical",
    defaultFocusAreas: [
      "Advanced SQL & Window Functions",
      "Data Cleaning, Validation & Anomaly Detection",
      "A/B Testing & Statistical Inference",
      "Product & Business Metrics (Retention/LTV/Churn)",
      "Data Modeling, Warehousing & Dimensional Design",
      "Data Storytelling & Executive Communication",
    ],
    competencies: [
      "SQL window functions (ROW_NUMBER, DENSE_RANK, LAG, LEAD), complex CTEs, and query optimization",
      "Data hygiene: handling missing data, deduplication, schema validation, and outlier detection",
      "Hypothesis testing, p-values, statistical power, minimum detectable effect, and sample size calculations",
      "Core metrics: retention cohorts, customer acquisition cost (CAC), LTV, churn rate, and funnel conversion",
      "Dimensional modeling (Star Schema, Fact vs Dimension tables, slowly changing dimensions)",
      "Translating quantitative metrics into actionable business decisions for non-technical stakeholders",
    ],
    promptGuidance:
      "Focus on analytics: advanced SQL queries, window functions, data cleaning, ETL validation, cohort retention, A/B testing statistics, business KPIs (churn, LTV, conversion), and stakeholder data storytelling. Do NOT ask web frontend or software architecture questions.",
    fallbackQuestions: [
      {
        question:
          "Write and explain a SQL query using window functions (e.g. LAG or ROW_NUMBER) to calculate the 30-day rolling retention rate of user cohorts by sign-up month.",
        category: "Technical",
        competency: "Advanced SQL & Cohort Analytics",
        expectedKeyPoints: [
          "Grouping users into monthly cohorts using DATE_TRUNC('month', signup_date)",
          "Self-joining activity logs or using conditional CASE WHEN datediff <= 30",
          "Using COUNT(DISTINCT user_id) to calculate active percentages",
          "Optimizing query performance with appropriate partition and date indexing",
        ],
        suggestedFollowUps: [
          "What is the performance difference between ROW_NUMBER() and DENSE_RANK() in this scenario?",
          "How would you adapt this query to compute rolling 7-day active users (WAU)?",
        ],
      },
      {
        question:
          "You observe a sudden 18% discrepancy in reported daily active users between your product analytics tool (e.g. Mixpanel) and your internal PostgreSQL data warehouse. How do you investigate and reconcile this?",
        category: "Technical",
        competency: "Data Validation & Pipeline Debugging",
        expectedKeyPoints: [
          "Checking event definition differences (session ping vs database mutation)",
          "Investigating client-side ad-blockers preventing analytics SDK pings",
          "Validating ETL pipeline lag, failed ingestion jobs, or timezone mismatches (UTC vs local)",
          "Isolating discrepancies by platform, client app version, and user segment",
        ],
        suggestedFollowUps: [
          "How do you establish automated data anomaly alerts in dbt or your data warehouse?",
          "How do you communicate the discrepancy to executive leadership while investigating?",
        ],
      },
      {
        question:
          "How do you determine the required sample size and experiment duration for an A/B test on a checkout conversion funnel? What is statistical power and Minimum Detectable Effect (MDE)?",
        category: "Technical",
        competency: "A/B Testing & Statistical Inference",
        expectedKeyPoints: [
          "Baseline conversion rate calculation and chosen significance level (alpha, typically 0.05)",
          "Statistical power (1 - beta, typically 0.80) to detect true effects",
          "Trade-off between MDE and sample size: smaller effects require quadratically larger samples",
          "Account for business seasonality and day-of-week cycles (running at least 1-2 full weeks)",
        ],
        suggestedFollowUps: [
          "What is the danger of repeatedly checking p-values before the planned sample size is reached (peeking problem)?",
          "How do you handle variance reduction techniques like CUPED?",
        ],
      },
      {
        question:
          "Explain the difference between a Star Schema and a Snowflake Schema in data warehousing. When is a dimensional model preferred over a single wide flattened table?",
        category: "Technical",
        competency: "Data Modeling & Dimensional Design",
        expectedKeyPoints: [
          "Star schema: centralized fact table joined to denormalized dimension tables",
          "Snowflake schema: normalized dimensions with sub-dimension hierarchies",
          "Query performance trade-offs in modern columnar warehouses (BigQuery/Snowflake) vs relational OLTP",
          "Slowly Changing Dimensions (SCD Type 1 vs Type 2) for historical tracking",
        ],
        suggestedFollowUps: [
          "How does columnar storage alter the traditional argument against wide tables?",
          "What are surrogate keys and why are they used in dimension tables?",
        ],
      },
      {
        question:
          "Tell me about a time your data analysis contradicted a product manager's or executive's strongly held intuition about a feature launch. How did you present the data to convince them?",
        category: "Behavioral",
        competency: "Data Storytelling & Stakeholder Influence",
        expectedKeyPoints: [
          "Grounding findings in rigorous statistical methodology and clean data visualization",
          "Focusing on shared business objectives rather than proving someone wrong",
          "Anticipating counter-arguments and testing alternative hypotheses beforehand",
          "Actionable recommendation that helped the team pivot effectively",
        ],
        suggestedFollowUps: [
          "What visualization format did you use to make the insight intuitive?",
          "How did you follow up after the decision was implemented?",
        ],
      },
    ],
  },

  "Product Analyst": {
    role: "Product Analyst",
    category: "Technical",
    defaultFocusAreas: [
      "Product KPIs & Metric Frameworks",
      "Funnel Conversion & Drop-Off Diagnostics",
      "Experimentation, A/B Testing & Guardrail Metrics",
      "User Cohort Retention & Churn Analysis",
      "Customer Segmentation & Feature Adoption",
      "Translating Insights Into Product Strategy",
    ],
    competencies: [
      "Defining North Star metrics, input/driver metrics, and counter/guardrail metrics",
      "Funnel drop-off decomposition: step-by-step conversion, user intent, and friction points",
      "Experiment design: randomization units, network interference, and sample ratio mismatch (SRM)",
      "Cohort curves: flattening retention curves, smile curves, and power user curves (L28)",
      "Behavioral clustering, RFM segmentation, and feature stickiness (DAU/MAU)",
      "Influencing product roadmaps and prioritization through quantitative business cases",
    ],
    promptGuidance:
      "Focus on product strategy and quantitative product analytics: North Star metrics, input vs output metrics, funnel drop-off analysis, retention cohort curves, A/B testing design with guardrail metrics, and user segmentation. Do NOT ask frontend coding or low-level software architecture questions.",
    fallbackQuestions: [
      {
        question:
          "You are the product analyst for a SaaS workspace product. How would you define the North Star Metric, its key input drivers, and the necessary guardrail metrics to prevent unintended negative consequences?",
        category: "Technical",
        competency: "Product Metric Frameworks",
        expectedKeyPoints: [
          "North Star reflects core customer value delivered (e.g. Weekly Active Collaborators or Documents Completed)",
          "Input drivers: Activation rate, creation frequency, collaboration invitations",
          "Guardrail metrics: Churn rate, notification unsubscribe rate, system latency, support tickets",
          "Avoiding vanity metrics like total registered accounts",
        ],
        suggestedFollowUps: [
          "If your North Star metric increases while customer satisfaction (CSAT) drops, what do you investigate?",
          "How do you tie product input metrics to financial ARR/MRR outcomes?",
        ],
      },
      {
        question:
          "Following a major redesign, your onboarding funnel shows a 25% drop between Step 2 (Account Setup) and Step 3 (First Action). How do you diagnose whether this is user friction, technical bugs, or changing traffic quality?",
        category: "Technical",
        competency: "Funnel Analysis & Drop-Off Diagnostics",
        expectedKeyPoints: [
          "Segmenting drop-offs by device, browser, OS, and client version to detect technical errors",
          "Analyzing acquisition channels to detect shifts in low-intent marketing traffic",
          "Inspecting session replay logs and time-spent-on-step distributions",
          "Evaluating form field validation error frequencies on Step 2",
        ],
        suggestedFollowUps: [
          "How would you design a lightweight experiment to test your hypothesis?",
          "What is the difference between drop-off rate and abandonment rate?",
        ],
      },
      {
        question:
          "In an A/B test for a social or collaborative feature, how do you detect and handle Sample Ratio Mismatch (SRM) and network interference (spillover effects)?",
        category: "Technical",
        competency: "Advanced Experimentation & A/B Testing",
        expectedKeyPoints: [
          "SRM detection using Chi-squared goodness-of-fit test on observed vs expected traffic split",
          "Common root causes of SRM: bot filtering asymmetry, redirect performance differences, caching",
          "Network interference: treatment users affecting control users in collaborative workspaces",
          "Mitigation strategies: cluster-based randomization or switchback/interleaved experiments",
        ],
        suggestedFollowUps: [
          "Why is an experiment invalid if an SRM is detected, even if the primary metric is p < 0.01?",
          "How do you calculate the minimum duration of an experiment accounting for novelty effects?",
        ],
      },
      {
        question:
          "Explain how to interpret an L28 activity curve (power user curve) and a cohort retention curve. What indicates true product-market fit versus a 'leaky bucket' product?",
        category: "Technical",
        competency: "Cohort Retention & Power User Analysis",
        expectedKeyPoints: [
          "Retention curve flattening asymptotically indicates true retention and PMF",
          "Curves trending continuously toward zero represent a leaky bucket",
          "L28 curve (days active out of past 28): right-skewed indicates sticky daily habits",
          "Smile retention curve driven by successful win-back or viral team invitations",
        ],
        suggestedFollowUps: [
          "How do you calculate DAU/MAU stickiness and what are its limitations across different product categories?",
          "What actionable experiment would you suggest if Day 1 retention is high but Day 30 is low?",
        ],
      },
      {
        question:
          "Tell me about a time you identified an underutilized feature through product data that ended up having a massive correlation with high customer lifetime value. How did you guide the product team to act on it?",
        category: "Behavioral",
        competency: "Product Insights & Feature Discovery",
        expectedKeyPoints: [
          "Methodology used to discover the correlation (e.g. feature adoption vs 90-day retention analysis)",
          "Avoiding confounding causality: proving whether the feature caused retention or power users simply found it",
          "Designing an activation experiment to test causality by pushing new users into the feature",
          "Business impact and long-term retention lift achieved",
        ],
        suggestedFollowUps: [
          "How did you address the survivor bias in your cohort analysis?",
          "What trade-off did the product team make to prioritize your recommendation?",
        ],
      },
    ],
  },

  "DevOps Engineer": {
    role: "DevOps Engineer",
    category: "Technical",
    defaultFocusAreas: [
      "CI/CD Pipelines & Deployment Automation",
      "Container Orchestration & Kubernetes Architecture",
      "Infrastructure as Code (Terraform & GitOps)",
      "Cloud Infrastructure & Networking (AWS/GCP)",
      "Observability, Metrics & Distributed Tracing",
      "Site Reliability Engineering (SLO/SLA & Incident Response)",
    ],
    competencies: [
      "Pipeline orchestration (GitHub Actions, GitLab CI, ArgoCD), artifact versioning, and canary deployments",
      "Kubernetes pod scheduling, control plane components, ingress controllers, CNI, and service meshes",
      "Terraform state management, module design, remote backends, and drift detection",
      "VPC peering, NAT gateways, security groups, IAM least privilege, and TLS termination",
      "Prometheus metrics scraping, Grafana dashboards, and OpenTelemetry collector topologies",
      "Error budget policies, burn rates, chaos engineering, and blameless postmortems",
    ],
    promptGuidance:
      "Focus exclusively on DevOps, SRE, and cloud infrastructure: CI/CD automation, Docker/Kubernetes orchestration, Terraform/IaC, AWS/GCP architecture, security, monitoring (Prometheus/Grafana), and high availability. Do NOT ask frontend CSS/React questions or purely algorithmic leetcode questions.",
    fallbackQuestions: [
      {
        question:
          "How do you architect a zero-downtime progressive deployment strategy in Kubernetes using ArgoCD and Argo Rollouts (Canary/Blue-Green)? How do you automate rollback based on Prometheus error rate metrics?",
        category: "Technical",
        competency: "Kubernetes Architecture & Progressive Delivery",
        expectedKeyPoints: [
          "Traffic routing via ingress controllers or service mesh (Envoy/Istio)",
          "Step-based canary weight progression (e.g. 10%, 25%, 50%, 100%) with pause duration",
          "Automated metric analysis querying Prometheus for 5xx error rate and p99 latency thresholds",
          "Instant rollback triggered upon metric failure without operator intervention",
        ],
        suggestedFollowUps: [
          "How do you handle database schema migrations during canary deployments?",
          "What is the difference between a readiness probe and a liveness probe failure in Kubernetes?",
        ],
      },
      {
        question:
          "How do you structure Terraform code across multiple environments (Dev, Staging, Prod) to prevent state drift, maintain DRY modularity, and enforce state locking with remote backends?",
        category: "Technical",
        competency: "Infrastructure as Code & Terraform State",
        expectedKeyPoints: [
          "Remote state backend in S3 with DynamoDB state locking or Terraform Cloud",
          "Separation of state files by environment and architectural layer (network, compute, data)",
          "Reusable versioned modules with strictly validated input variables",
          "CI/CD pipeline with automated plan checks and drift detection schedules",
        ],
        suggestedFollowUps: [
          "How do you handle sensitive secrets in Terraform state files?",
          "When should you use Terraform Workspaces vs separate directory structures?",
        ],
      },
      {
        question:
          "Explain the difference between SLIs, SLOs, and SLAs. How do you construct an error budget burn-rate alert in Prometheus to avoid alert fatigue while catching critical outages?",
        category: "Technical",
        competency: "SRE Reliability & Observability",
        expectedKeyPoints: [
          "SLI: Service Level Indicator (actual measured latency or availability %)",
          "SLO: Target goal agreed internally with engineering (e.g. 99.9% success over 30 days)",
          "SLA: Contractual obligation to customers with financial penalties",
          "Multi-window, multi-burn-rate alerting (e.g. alerting if 2% of 30-day budget burns in 1 hour)",
        ],
        suggestedFollowUps: [
          "What policy do you enforce when an engineering team exhausts their error budget for the month?",
          "How do you measure availability for asynchronous background queue workers?",
        ],
      },
      {
        question:
          "How do you secure a modern software supply chain and CI/CD pipeline against malicious dependency injection and runner compromise?",
        category: "Technical",
        competency: "DevSecOps & Supply Chain Security",
        expectedKeyPoints: [
          "Ephemeral, single-use isolated runner virtual machines",
          "Cryptographic artifact signing and verification using Sigstore / Cosign",
          "OpenID Connect (OIDC) authentication with AWS/GCP to eliminate long-lived cloud credentials",
          "Automated SBOM (Software Bill of Materials) generation and vulnerability scanning (Trivy/Grype)",
        ],
        suggestedFollowUps: [
          "How do you prevent malicious pull request forks from accessing CI secrets?",
          "What is SLSA framework and what tier does your current deployment pipeline meet?",
        ],
      },
      {
        question:
          "Describe a high-severity production outage caused by an infrastructure or networking failure (e.g. DNS outage, certificate expiry, or pod crashloop). How did you triage, resolve, and establish preventive guardrails?",
        category: "Behavioral",
        competency: "Incident Command & Postmortem Culture",
        expectedKeyPoints: [
          "Calm incident triage, hypothesis testing, and stakeholder communication cadence",
          "Immediate tactical mitigation (traffic failover, scaling, or rollback)",
          "Blameless postmortem uncovering systemic root causes rather than operator blame",
          "Concrete follow-up guardrails (e.g. automated cert renewal alarms, chaos tests)",
        ],
        suggestedFollowUps: [
          "How did you keep executive stakeholders informed without distracting responding engineers?",
          "What chaos engineering experiment did you create to verify the fix?",
        ],
      },
    ],
  },

  "Machine Learning Engineer": {
    role: "Machine Learning Engineer",
    category: "Technical",
    defaultFocusAreas: [
      "Model Training, Loss Functions & Fine-Tuning",
      "Feature Engineering, Embeddings & Feature Stores",
      "Model Evaluation Metrics & Validation Schemes",
      "ML Inference Optimization & Quantization",
      "Data Pipelines, Data Drift & Concept Drift",
      "LLMs, RAG Architectures & Vector Search",
    ],
    competencies: [
      "Supervised, unsupervised, and self-supervised training architectures (Transformers, CNNs, GBDTs)",
      "Handling extreme class imbalance: focal loss, oversampling (SMOTE), and cost-sensitive learning",
      "Feature stores (Feast, Hopsworks), point-in-time joins, and train-serving skew prevention",
      "Inference acceleration: FP16/INT8 quantization, TensorRT, vLLM, and ONNX runtime optimization",
      "Production monitoring: Population Stability Index (PSI), Kolmogorov-Smirnov test, and ground-truth lag",
      "RAG pipelines: embedding models, vector index algorithms (HNSW, IVF-PQ), chunking, and re-ranking",
    ],
    promptGuidance:
      "Focus on machine learning engineering: model architectures, training trade-offs, loss functions, feature pipelines, inference latency optimization, evaluation metrics (ROC-AUC vs PR-AUC), LLM/RAG architectures, and production model monitoring. Do NOT ask generic frontend questions.",
    fallbackQuestions: [
      {
        question:
          "When training a classification model on tabular data with severe class imbalance (1:1000 positive ratio), why is ROC-AUC misleading, and how do you design your evaluation metric, loss function, and threshold calibration strategy?",
        category: "Technical",
        competency: "Model Evaluation & Loss Functions",
        expectedKeyPoints: [
          "ROC-AUC False Positive Rate denominator is dominated by huge negative class volume",
          "Precision-Recall AUC (PR-AUC) focuses strictly on positive class performance",
          "Loss function: Focal Loss or weighted cross-entropy to downweight easy negative examples",
          "Cost-sensitive threshold calibration optimizing expected monetary loss or F-beta score",
        ],
        suggestedFollowUps: [
          "What is the difference between macro, micro, and weighted F1 scores?",
          "How do you evaluate calibration using Brier score and reliability curves?",
        ],
      },
      {
        question:
          "What is train-serving skew in machine learning systems, and how do you architect a feature store with point-in-time correctness to prevent future data leakage?",
        category: "Technical",
        competency: "Feature Stores & Pipeline Integrity",
        expectedKeyPoints: [
          "Train-serving skew caused by discrepancy between offline training features and online serving inputs",
          "Data leakage occurs when target or future information leaks into training feature values",
          "Point-in-time joins (AS-OF joins) ensuring features only reflect state at prediction timestamp",
          "Dual storage feature store: low-latency key-value store for serving, columnar warehouse for training",
        ],
        suggestedFollowUps: [
          "How do you test feature transformations to ensure identical output across Python and production C++/Go inference?",
          "How do you handle missing feature values during live inference without increasing latency?",
        ],
      },
      {
        question:
          "In a production RAG (Retrieval-Augmented Generation) system, how do you optimize retrieval accuracy and prevent hallucinations? Address chunking strategy, dense vs sparse hybrid search, and re-ranking models.",
        category: "Technical",
        competency: "RAG Architectures & LLM Engineering",
        expectedKeyPoints: [
          "Semantic chunking with contextual headers to avoid breaking entity relationships",
          "Hybrid search combining BM25 keyword matching with dense vector cosine similarity via Reciprocal Rank Fusion (RRF)",
          "Cross-encoder re-ranking (e.g. Cohere / BGE) on top candidate passages before LLM context generation",
          "Grounding validation and hallucination checks using citation attribution prompts",
        ],
        suggestedFollowUps: [
          "What are the latency trade-offs between HNSW and IVF-PQ vector indexing in production?",
          "When is fine-tuning with LoRA preferred over a purely retrieval-augmented approach?",
        ],
      },
      {
        question:
          "How do you optimize a large deep learning model for sub-50ms p99 inference latency on edge or cloud GPU hardware? Discuss quantization (INT8/FP8), model pruning, and batching strategies.",
        category: "Technical",
        competency: "Inference Latency Optimization",
        expectedKeyPoints: [
          "Post-training quantization (PTQ) vs Quantization-Aware Training (QAT) to preserve accuracy",
          "Operator fusion and kernel optimization using TensorRT or ONNX Runtime",
          "Continuous dynamic batching (e.g. vLLM / Triton Inference Server) to maximize GPU compute saturation",
          "Speculative decoding or KV-cache management in Transformer autoregressive generation",
        ],
        suggestedFollowUps: [
          "What causes perplexity degradation when quantizing Transformer weights to 4-bit?",
          "How do you monitor GPU memory fragmentation under high concurrent request bursts?",
        ],
      },
      {
        question:
          "Tell me about a time a model that looked outstanding in offline offline cross-validation severely degraded after deployment to production. How did you identify the root cause and resolve it?",
        category: "Behavioral",
        competency: "Production ML Debugging & Post-Deployment",
        expectedKeyPoints: [
          "Identifying the divergence through production telemetry (prediction drift vs true labels)",
          "Root cause analysis: distribution shift (covariate shift), unexpected real-world input anomalies, or data leakage",
          "Implementing immediate safeguards (fallback heuristics, rules engine, or shadow deployment)",
          "Building automated drift detection pipelines (PSI/KS tests) to catch future shifts early",
        ],
        suggestedFollowUps: [
          "How did you manage stakeholder expectations while the model was being recalibrated?",
          "What automated retrain trigger did you put in place?",
        ],
      },
    ],
  },

  "System Design": {
    role: "System Design",
    category: "Technical",
    defaultFocusAreas: [
      "High-Throughput Distributed Architecture",
      "Data Partitioning, Sharding & Replication",
      "Distributed Caching & Cache Invalidation",
      "Message Queues, Event Sourcing & CQRS",
      "Resiliency, Rate Limiting & Circuit Breakers",
      "Global Multi-Region Active-Active Availability",
    ],
    competencies: [
      "Capacity estimation: QPS calculations, bandwidth saturation, storage growth, and memory requirements",
      "Horizontal scaling, stateless compute tiers, and stateful storage partitioning (consistent hashing)",
      "Consensus protocols (Raft, Paxos), CAP theorem trade-offs, and eventual consistency models",
      "Event-driven topologies (Kafka, Pulsar), event sourcing, idempotent consumers, and outbox pattern",
      "Resilience patterns: bulkhead isolation, token bucket rate limiters, backpressure, and graceful degradation",
      "Multi-region data replication, conflict resolution (CRDTs, vector clocks), and disaster recovery RPO/RTO",
    ],
    promptGuidance:
      "Focus purely on large-scale distributed system design: high throughput (100k+ QPS), petabyte-scale storage, data partitioning, caching, message queues, event sourcing, consistency trade-offs, and failure recovery. Questions must test trade-off reasoning and architectural depth.",
    fallbackQuestions: [
      {
        question:
          "Design a globally distributed rate limiting service capable of handling 500,000 requests per second across multiple AWS regions. How do you prevent clock skew and race conditions while keeping latency under 5 milliseconds?",
        category: "System Design",
        competency: "Distributed Rate Limiting & Concurrency",
        expectedKeyPoints: [
          "Algorithm choice: Sliding Window Log vs Token Bucket / Leaky Bucket",
          "Local in-memory token caching on application nodes with asynchronous batch sync to Redis cluster",
          "Handling multi-region state: eventual consistency with local rate allocations rather than cross-region synchronous RPCs",
          "Lua scripts executed atomically in Redis to avoid race conditions",
        ],
        suggestedFollowUps: [
          "What happens if the Redis rate-limiter cluster goes completely down (fail open vs fail closed)?",
          "How do you prevent a malicious DDoS client from saturating rate limiter memory?",
        ],
      },
      {
        question:
          "Design a real-time collaborative document editing system (like Google Docs or Figma). How do you handle concurrent conflict resolution across distributed offline and online users?",
        category: "System Design",
        competency: "Conflict Resolution & Collaborative Systems",
        expectedKeyPoints: [
          "Operational Transformation (OT) vs Conflict-free Replicated Data Types (CRDTs - e.g. Yjs, Automerge)",
          "CRDT state-based vs operation-based replication trade-offs",
          "WebSocket connection termination layer with persistent socket state management",
          "Compacting historical operation logs to prevent unbounded memory growth",
        ],
        suggestedFollowUps: [
          "How do you design cursor presence broadcasting without overloading WebSocket server bandwidth?",
          "How do you persist snapshots of the document efficiently to object storage?",
        ],
      },
      {
        question:
          "Design a financial ledger service that processes balance transfers between millions of accounts. How do you guarantee absolute ACID consistency, prevent double spending, and handle high-frequency accounts (e.g. merchant accounts) without deadlock?",
        category: "System Design",
        competency: "Financial Ledgers, Transactions & Sagas",
        expectedKeyPoints: [
          "Double-entry bookkeeping model (every transfer is an immutable debit and credit pair)",
          "Avoiding hot-spot row locks on popular accounts using partitioned sub-accounts or reservation patterns",
          "Two-Phase Commit (2PC) or Sagas with compensating transactions for distributed accounts",
          "Idempotency keys and event sourcing with strict deterministic replay",
        ],
        suggestedFollowUps: [
          "Why is event sourcing particularly suited for auditability in financial systems?",
          "How do you handle database failover without losing in-flight transaction state?",
        ],
      },
      {
        question:
          "Design a real-time video streaming metrics ingestion pipeline handling 10 million telemetry events per second. Detail the ingestion layer, message buffer, stream processing, and time-series database tier.",
        category: "System Design",
        competency: "High-Volume Stream Ingestion & Time-Series Storage",
        expectedKeyPoints: [
          "Load-balanced ingestion gateways doing lightweight protocol validation (HTTP/2 or gRPC)",
          "Distributed partitioned message buffer (Apache Kafka / Redpanda) partitioned by deviceId or streamId",
          "Stream processing engine (Apache Flink) computing sliding window aggregations with out-of-order event handling (watermarks)",
          "Time-series database (ClickHouse / TimescaleDB) optimized for columnar compression and fast rollup queries",
        ],
        suggestedFollowUps: [
          "How do you handle late-arriving telemetry events from mobile devices reconnecting after an outage?",
          "How do you size Kafka partitions for 10 million events per second?",
        ],
      },
      {
        question:
          "How do you design a multi-region active-active database architecture with near-zero RPO (Recovery Point Objective) and RTO (Recovery Time Objective)? Walk through the trade-offs between synchronous cross-region writes and asynchronous replication with conflict resolution.",
        category: "System Design",
        competency: "Multi-Region Availability & Disaster Recovery",
        expectedKeyPoints: [
          "Speed-of-light physical latency constraints in synchronous cross-region consensus (e.g. Spanner TrueTime)",
          "Asynchronous replication with Last-Write-Wins (LWW) or Vector Clocks for conflict detection",
          "Geo-DNS routing with health checks and anycast IP failover",
          "Partitioning data by user residency to keep most write transactions local to a single region",
        ],
        suggestedFollowUps: [
          "What is split-brain scenario and how do quorum consensus algorithms prevent it?",
          "How do you test catastrophic regional disaster recovery in production without impacting users?",
        ],
      },
    ],
  },
};

/**
 * Normalizes role input and returns matching blueprint.
 */
export function getRoleBlueprint(roleName: string): RoleBlueprint {
  if (!roleName) return ROLE_BLUEPRINTS["Software Engineer"];
  if (ROLE_BLUEPRINTS[roleName]) return ROLE_BLUEPRINTS[roleName];

  const lower = roleName.toLowerCase().trim();
  if (lower.includes("front") || lower.includes("react") || lower.includes("ui")) {
    return ROLE_BLUEPRINTS["Frontend Developer"];
  }
  if (lower.includes("back") || lower.includes("api") || lower.includes("server")) {
    return ROLE_BLUEPRINTS["Backend Developer"];
  }
  if (lower.includes("full") || lower.includes("stack")) {
    return ROLE_BLUEPRINTS["Full Stack Developer"];
  }
  if (lower.includes("devops") || lower.includes("sre") || lower.includes("cloud") || lower.includes("infrastructure")) {
    return ROLE_BLUEPRINTS["DevOps Engineer"];
  }
  if (lower.includes("machine") || lower.includes("ml") || lower.includes("ai") || lower.includes("data scientist")) {
    return ROLE_BLUEPRINTS["Machine Learning Engineer"];
  }
  if (lower.includes("system design") || lower.includes("architect") || lower.includes("distributed")) {
    return ROLE_BLUEPRINTS["System Design"];
  }
  if (lower.includes("data") || lower.includes("sql") || lower.includes("bi analyst")) {
    return ROLE_BLUEPRINTS["Data Analyst"];
  }
  if (lower.includes("product")) {
    return ROLE_BLUEPRINTS["Product Analyst"];
  }
  return ROLE_BLUEPRINTS["Software Engineer"];
}

/**
 * Returns tailored focus areas for the selected role.
 */
export function getRoleFocusAreas(role: string): string[] {
  const blueprint = getRoleBlueprint(role);
  return blueprint.defaultFocusAreas;
}

/**
 * Returns role-calibrated fallback questions for any role and difficulty.
 */
export function getRoleFallbackQuestions(
  role: string,
  difficulty: string = "Intermediate",
  focusAreas?: string[],
  candidateResumeText?: string
): AIQuestion[] {
  const blueprint = getRoleBlueprint(role);
  const selectedFocus =
    focusAreas && focusAreas.length > 0 ? focusAreas : blueprint.defaultFocusAreas;

  const diffLabel: "Easy" | "Medium" | "Hard" =
    difficulty === "Beginner" || difficulty === "Easy"
      ? "Easy"
      : difficulty === "Advanced" || difficulty === "Hard"
      ? "Hard"
      : "Medium";

  const questionTypes: Array<"conceptual" | "practical" | "resume_project" | "scenario" | "behavioral"> = [
    "conceptual",
    "practical",
    "resume_project",
    "scenario",
    "behavioral",
  ];

  return blueprint.fallbackQuestions.map((q, idx) => {
    const focus = selectedFocus[idx % selectedFocus.length];
    const qType = questionTypes[idx % questionTypes.length];
    const resumeCited =
      candidateResumeText && candidateResumeText.trim().length > 10
        ? `Grounded in candidate's extracted background & ${focus}`
        : "Calibrated from role blueprint";

    return {
      id: `q_role_${Date.now()}_${idx}`,
      number: idx + 1,
      question: q.question,
      targetRole: blueprint.role,
      category: q.category,
      difficulty: diffLabel,
      competency: q.competency,
      focusArea: focus,
      relevanceReason: `Calibrated specifically for ${blueprint.role} (${difficulty} level). Focus: ${focus}`,
      evidence: resumeCited,
      resumeReference: resumeCited,
      expectedKeyPoints: q.expectedKeyPoints,
      evaluationCriteria: q.expectedKeyPoints,
      suggestedFollowUps: q.suggestedFollowUps,
      questionType: qType,
      seniorityLevel: difficulty,
      isApproved: true,
      isCustom: false,
      isAiGenerated: false,
      source: "fallback",
    };
  });
}
