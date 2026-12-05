// All site content lives here. Every fact comes from the resume or the project READMEs.
// Edit this file to change text, links, projects or skills. No other file needs to change.

export const profile = {
  first: "VAISHNAVI",
  last: "BHAIRISHETTY",
  fullName: "Vaishnavi Bhairishetty",
  intro: "Curious, Building, Shipping.",
  leftLead: "Software engineer working where distributed backend architecture meets agentic AI.",
  rightLead: "1+ year of internships across the SDLC, turning ambiguous requirements into tested, documented services.",
  centerLead: "Finishing my B.S. in Computer Science at Arizona State University, December 2026.",
  marquee: "AI systems that stay grounded, testable and explainable",
  email: "vaishnavibhairishetty@gmail.com",
  phone: "602-884-0037",
  github: "https://github.com/vbhairishetty",
  linkedin: "https://www.linkedin.com/in/vaishnavibhairishetty",
  resume: "/Vaishnavi_Bhairishetty_Resume.pdf",
  // Put a photo or avatar at public/avatar.png and set this to "/avatar.png".
  avatar: "/avatar.jpg", // shown in grayscale, turns to color on hover
  avatarColor: "", // optional separate color version, e.g. "/avatar-color.png"
  location: "Phoenix, Arizona · Open to relocation anywhere in the US",
  lookingFor:
    "I’m looking for full-time software engineering roles starting after I graduate in December 2026, in backend, distributed systems and applied AI.",
};

export const whatIDo =
  "I design multi-agent systems, event-driven microservices and the databases behind them, then back them with tests, CI/CD and documentation so they hold up outside a demo.";

export const whatIDoDetail =
  "I care about turning ambiguous requirements into clear designs, reviewing code carefully (including AI-generated code), and writing documentation the next engineer can actually use.";

export type Strength = { title: string; text: string; icon: IconName; accent: string };
export type IconName = "agents" | "network" | "gauge" | "check" | "loop" | "book" | "people";

export const strengths: Strength[] = [
  { title: "Applied AI builder", text: "Supervisor-Worker agents with LangGraph, ReAct and tool calling", icon: "agents", accent: "#147c93" },
  { title: "Distributed systems", text: "Kafka pipelines, microservices, fault-tolerant consumers", icon: "network", accent: "#5b5bd6" },
  { title: "Performance minded", text: "Schema design and query tuning that cut real latency", icon: "gauge", accent: "#c2410c" },
  { title: "Quality first", text: "Code reviews, unit tests, and checks on AI-generated code", icon: "check", accent: "#15803d" },
  { title: "End-to-end owner", text: "Ambiguous requirements to deployed, documented services", icon: "loop", accent: "#b45309" },
  { title: "Clear communicator", text: "Technical docs and READMEs people can actually follow", icon: "book", accent: "#7c3aed" },
  { title: "Team player", text: "Shipped team projects across hackathons and coursework", icon: "people", accent: "#be185d" },
];

export const educationFootnote = "Member of Women in CS and the Software Developer Association, and an Adobe Student Ambassador.";

export const education = [
  {
    date: "Graduating Dec 2026",
    school: "Arizona State University",
    degree: "Bachelor of Science in Computer Science",
    place: "Tempe, Arizona",
    note: "Dean’s List · Sun Award",
    coursework:
      "Data Structures & Algorithms · Object-Oriented Programming · Operating Systems · Database Management Systems · Distributed Software Systems · Agile Methodologies & TDD · Software Integration",
  },
];

export const metrics = [
  { value: "02", label: "Software internships" },
  { value: "40%", label: "Dashboard latency cut" },
  { value: "95%", label: "Test coverage, up from 60%" },
  { value: "07", label: "Projects shipped or in progress" },
];

export type Job = {
  company: string;
  short: string;
  kind: string;
  range: string;
  dates: string;
  role: string;
  location?: string;
  summary: string;
  highlights: string[];
  groups: { title: string; items: string[] }[];
  stack: string[];
};

export const jobs: Job[] = [
  {
    company: "Dune Dragon LLC",
    short: "DD",
    kind: "Internship",
    range: "2026 – Now",
    dates: "Jan 2026 – Present",
    role: "Software Developer Intern",
    summary: "A distributed multi-agent tutoring platform that turns student questions into personalized study plans.",
    highlights: [
      "Building the platform in Python with LangGraph on a Supervisor-Worker architecture that manages conversation state and routes queries.",
      "Split ambiguous tutoring requirements into Retrieval, Diagnostic and Remediation agents using ReAct and tool calling.",
      "Designed SQLAlchemy models for agent state, memory and student progress that power an educator dashboard.",
    ],
    groups: [
      {
        title: "Agent architecture",
        items: [
          "Built a distributed multi-agent tutoring platform in Python using LangGraph, with a Supervisor-Worker architecture that manages conversation state and routes student queries to specialized agents.",
          "Broke ambiguous tutoring requirements into well-defined Retrieval, Diagnostic and Remediation agents, using the ReAct framework with tool calling to deliver grounded, personalized study plans.",
        ],
      },
      {
        title: "Data layer",
        items: ["Designed SQLAlchemy models for agent state, memory and student progress, powering an educator dashboard."],
      },
      {
        title: "Quality & process",
        items: [
          "Follow coding standards and Agile/Scrum SDLC practices.",
          "Validate AI-generated code (Antigravity) through code reviews and unit testing, and author technical documentation.",
        ],
      },
    ],
    stack: ["Python", "LangGraph", "ReAct", "Tool calling", "SQLAlchemy", "Agile/Scrum", "Unit testing"],
  },
  {
    company: "Mindlr AI",
    short: "MA",
    kind: "Internship",
    range: "2025",
    dates: "Jan 2025 – Aug 2025",
    role: "Full-Stack Developer Intern",
    summary: "Backend microservices and React UI for LLM-driven agent workflows.",
    highlights: [
      "Designed backend microservices and REST APIs in FastAPI that orchestrate LLM agent workflows with function calling.",
      "Cut dashboard latency 40% (~800ms → under 500ms) by tuning slow queries and indexing key columns.",
      "Built reusable React.js components and API integrations with a cross-functional team.",
    ],
    groups: [
      {
        title: "Backend & APIs",
        items: [
          "Designed and developed scalable, high-performance backend microservices and RESTful APIs in Python (FastAPI) to orchestrate LLM-driven agent workflows, using function calling for specialized data retrieval.",
        ],
      },
      {
        title: "Data & performance",
        items: [
          "Owned schema design and query performance for user-profile storage; debugged slow queries and indexed key columns, cutting dashboard latency by 40% (~800ms to under 500ms).",
        ],
      },
      {
        title: "Frontend & collaboration",
        items: [
          "Built reusable React.js UI components and API integrations through cross-functional collaboration, delivering a smooth data flow between the AI backend and the frontend.",
        ],
      },
    ],
    stack: ["Python", "FastAPI", "React.js", "REST APIs", "Microservices", "Function calling", "SQL"],
  },
];

export type Project = {
  title: string;
  kicker: string;
  year?: string;
  text: string;
  badge?: string;
  stack: string[];
  href?: string;
  live?: string;
  categories: Category[];
  role?: string;
  short: string;
  details: { title: string; items: string[] }[];
  flow?: string[];
};

export type Category = "AI & agents" | "Backend & data" | "Web & desktop";
export const categories: Category[] = ["AI & agents", "Backend & data", "Web & desktop"];

export const projects: Project[] = [
  {
    title: "Cairn",
    kicker: "Health-plan decision tool",
    year: "2026",
    text: "A free, open-source, self-hosted tool to compare employer health plans, with extra guidance for F-1 students moving to OPT. Every number links to its source.",
    badge: "In development",
    stack: ["Java 21", "Spring Boot", "Spring Modulith", "PostgreSQL", "Flyway", "Testcontainers", "Docker"],
    href: "https://github.com/vbhairishetty/cairn",
    categories: ["Backend & data"],
    short: "CA",
    flow: ["Upload SBC PDF", "Store & fingerprint", "Background job", "Extract table cells", "Turn text into rules", "Checks pass?", "Cost engine", "Compare plans"],
    details: [
      { title: "The problem", items: ["Choosing a health plan usually means reading a stack of PDFs in under an hour. Good decision tools exist, but they are sold to employers.", "Graduating F-1 students also face gaps between the school plan and the employer plan, and from Jan 1, 2027, F-1 holders on OPT and STEM OPT cannot get marketplace premium subsidies."] },
      { title: "My role", items: ["Solo project: design, architecture and implementation."] },
      { title: "Approach", items: ["A Spring Boot modular monolith split into modules whose boundaries are checked by a test on every build.", "Uploaded PDFs are checked, stored under a generated name and fingerprinted so the same file is never processed twice.", "Table cells are extracted with their page and position, turned into typed plan rules, and sanity-checked; anything doubtful waits for the user to confirm.", "A deterministic cost engine calculates yearly costs and reconciles the plan’s own coverage examples."] },
      { title: "Why it matters", items: ["Every number shows where it came from, it never guesses, and no AI does the math, so the same input always gives the same answer.", "Everything stays on your machine: no account, no login."] },
      { title: "Status", items: ["In active development. Build, CI, module structure, database migrations and the background job queue are done; v0.1.0 is planned for Dec 11, 2026."] },
    ],
  },
  {
    title: "Carryover",
    kicker: "Assistive learning app",
    year: "2026",
    text: "Helps autistic adults practice everyday tasks one step at a time, fading help as they improve and bringing it back when they get stuck. AI-suggested steps pass human review first.",
    badge: "Team Haven",
    role: "My part: backend setup, fading logic, and the Staff, Demo and Review pages.",
    stack: ["React", "FastAPI", "Python", "pytest"],
    href: "https://github.com/TeamHavenASU/Carryover",
    categories: ["AI & agents", "Web & desktop"],
    short: "CO",
    details: [
      { title: "The problem", items: ["Autistic adults can lose everyday skills they have already learned, and fixed instructions give everyone the same amount of help."] },
      { title: "What it does", items: ["Shows one step at a time, learns from each person’s own use where they get stuck, gives the smallest help that works, and fades it as they improve. If they struggle again, the help comes back.", "AI breaks steps into smaller steps only after a person approves them on the Review page; risky questions are caught by rules in code before the AI answers."] },
      { title: "My role", items: ["Backend setup and wiring every router together in the FastAPI app.", "Fading logic, shared with the event-data role.", "The Staff page (where each resident gets stuck), the Demo page (resident app in a phone frame, “Why this changed”, help chart) and the Review page (approve, edit or reject AI-suggested steps and skill cards)."] },
      { title: "Context", items: ["Built by Team Haven for the North American AI Challenge for Neurodiverse Learning, with First Place AZ as Challenge Partner. Runs on simulated residents only."] },
    ],
  },
  {
    title: "Freebie Radar",
    kicker: "Cubbie agent skill",
    year: "2026",
    text: "A Cubbie Skill for ASU students that finds free food, paid research studies, scholarships and hidden paid opportunities, then texts each match in iMessage with a link.",
    badge: "Cubbie Hackathon",
    stack: ["Agent Skills", "Python", "iMessage", "Cubbie"],
    href: "https://github.com/TeamAureon/freebie",
    categories: ["AI & agents"],
    short: "FR",
    details: [
      { title: "The problem", items: ["Free food, paid research studies, scholarships and paid internships are scattered across dozens of ASU sources, expire quickly, and are often posted by a college students never check."] },
      { title: "What it does", items: ["A Cubbie Skill that checks these sources, keeps only what is free or pays and fits the student’s profile, and texts each find in iMessage with a link.", "Also sends a weekly digest, same-day food alerts and deadline reminders, and never repeats an item."] },
      { title: "Context", items: ["Built by Team Aureon for Track 1 of the Cubbie Hackathon. Installed and tested on a real Cubbie account on Oct 24, 2026."] },
    ],
  },
  {
    title: "Electric Vehicle Revolution",
    kicker: "Interactive data story",
    text: "A scroll-based D3.js story of global EV adoption: sales, stock, a market-share heatmap, US charging infrastructure and a parallel-coordinates comparison.",
    stack: ["D3.js", "JavaScript", "HTML/CSS"],
    href: "https://github.com/Interactive-EV-Data-Visualization/electric-vehicle-revolution",
    live: "https://interactive-ev-data-visualization.github.io/electric-vehicle-revolution/",
    categories: ["Web & desktop"],
    short: "EV",
    details: [
      { title: "What it is", items: ["An interactive, scroll-based story of global EV adoption in five chapters: sales volume, cumulative stock, a market-share heatmap, US charging infrastructure, and a parallel-coordinates comparison of countries."] },
      { title: "Approach", items: ["Dynamic D3.js v7 charts with responsive resizing, year filters, a reset control and a dark/light mode toggle.", "Data from the IEA Global EV Data Explorer, the US DOE Alternative Fuels Data Center and Our World in Data."] },
      { title: "Team", items: ["Built with Mrudula Eluri and Tanmai Potla."] },
    ],
  },
  {
    title: "Portfolio",
    kicker: "Personal site & AI assistant",
    year: "2026",
    text: "This site: a Next.js portfolio with scroll-driven motion and an AI assistant that answers questions about my work, with a semantic cache so repeat questions skip the model.",
    stack: ["Next.js", "TypeScript", "React", "CSS", "Lenis", "Gemini API"],
    href: "https://github.com/vbhairishetty/portfolio-site",
    live: "https://vaishnavibhairishetty.vercel.app",
    categories: ["Web & desktop", "AI & agents"],
    short: "PF",
    details: [
      { title: "What it is", items: ["My personal portfolio, with a built-in assistant that recruiters can ask about my experience and projects."] },
      {
        title: "Approach",
        items: [
          "Stacked sections, a pinned experience panel and smooth scrolling with Lenis, driven by scroll progress in CSS variables.",
          "A Next.js API route calls Gemini through its OpenAI-compatible API, with a fallback model and per-visitor rate limits.",
          "A semantic cache matches a new question to earlier ones by exact text or embedding similarity and reuses the answer, so repeat questions are instant and use less quota.",
        ],
      },
    ],
  },
  {
    title: "StreamFlow",
    kicker: "Event-driven analytics",
    text: "A fault-tolerant Kafka producer-consumer pipeline into PostgreSQL that prevents message loss and cut processing latency 30%, with CI/CD on GitHub Actions.",
    badge: "30% faster",
    stack: ["Python", "Kafka", "PostgreSQL", "Docker", "GitHub Actions"],
    categories: ["Backend & data"],
    short: "SF",
    details: [
      { title: "What it is", items: ["An event-driven, distributed microservices backend in Python and Apache Kafka that ingests, buffers and processes real-time user activity logs."] },
      { title: "Outcome", items: ["A fault-tolerant producer-consumer pipeline into PostgreSQL that prevents message loss and cut processing latency by 30%.", "Builds, unit tests and deployments automated with Docker and a GitHub Actions CI/CD pipeline."] },
    ],
  },
  {
    title: "Compass 360",
    kicker: "Discussion management",
    text: "A secure, role-based help system for ASU CSE 360: a Java REST API on MVC with password hashing and token auth, a JavaFX client, and JUnit tests.",
    badge: "95% coverage",
    stack: ["Java", "JavaFX", "JUnit", "MVC"],
    href: "https://github.com/vbhairishetty/Compass-360-Discussion-Management-System",
    categories: ["Backend & data", "Web & desktop"],
    short: "C3",
    details: [
      { title: "What it is", items: ["A secure, role-based help system built for ASU CSE 360 for Admins, Instructors, TAs, Students and Past Students."] },
      { title: "Approach", items: ["A Java REST API on the MVC pattern with password hashing and token auth, and a JavaFX desktop client.", "Invitation-only registration, OTP-based password reset, encrypted special-access groups and backup/restore of articles."] },
      { title: "Outcome", items: ["JUnit unit tests raised code coverage from 60% to 95%."] },
    ],
  },
  {
    title: "StartupScope AI",
    kicker: "Job discovery platform",
    text: "A Python pipeline that scrapes, cleans and loads 2,000+ weekly job listings into PostgreSQL on AWS RDS, with FastAPI keyword matching on EC2.",
    stack: ["Python", "FastAPI", "AWS", "PostgreSQL", "Kubernetes"],
    categories: ["Backend & data"],
    short: "SS",
    details: [
      { title: "What it is", items: ["An intelligent job discovery platform."] },
      { title: "Approach", items: ["An automated Python pipeline scrapes, cleans and ingests 2,000+ weekly job listings into PostgreSQL on AWS RDS.", "FastAPI REST endpoints on AWS EC2 handle keyword matching; services scale with Docker and Kubernetes."] },
    ],
  },
];

export type Tool = { name: string; used?: string };
export const toolkit: { title: string; text: string; theme: "light" | "mist" | "dark" | "sand"; tools: Tool[] }[] = [
  {
    title: "Systems & Backend.",
    text: "Services, APIs and data layers built to stay reliable.",
    theme: "light",
    tools: [
      { name: "Java", used: "Cairn, Compass 360" },
      { name: "Python", used: "Dune Dragon, Mindlr AI, StreamFlow" },
      { name: "Spring Boot", used: "Cairn" },
      { name: "FastAPI", used: "Mindlr AI, Carryover, StartupScope AI" },
      { name: "SQLAlchemy", used: "Dune Dragon" },
      { name: "PostgreSQL", used: "Cairn, StreamFlow, StartupScope AI" },
      { name: "Apache Kafka", used: "StreamFlow" },
      { name: "REST APIs", used: "Mindlr AI, Compass 360" },
    ],
  },
  {
    title: "AI & Data.",
    text: "Grounding LLMs in real data, tools and workflows.",
    theme: "mist",
    tools: [
      { name: "LangGraph", used: "Dune Dragon" },
      { name: "LangChain" },
      { name: "ReAct", used: "Dune Dragon" },
      { name: "Tool calling", used: "Dune Dragon, Mindlr AI" },
      { name: "RAG" },
      { name: "OpenAI API" },
      { name: "Chroma" },
      { name: "Pinecone" },
      { name: "D3.js", used: "EV Revolution" },
    ],
  },
  {
    title: "Cloud & Delivery.",
    text: "Repeatable builds, tests and deployments.",
    theme: "dark",
    tools: [
      { name: "AWS EC2", used: "StartupScope AI" },
      { name: "AWS RDS", used: "StartupScope AI" },
      { name: "Docker", used: "Cairn, StreamFlow" },
      { name: "Kubernetes", used: "StartupScope AI" },
      { name: "GitHub Actions", used: "StreamFlow, Cairn" },
      { name: "Flyway", used: "Cairn" },
      { name: "Git", used: "Every project" },
    ],
  },
  {
    title: "Product Engineering.",
    text: "Usable interfaces with tests behind them.",
    theme: "sand",
    tools: [
      { name: "React.js", used: "Mindlr AI, Carryover" },
      { name: "TypeScript", used: "This site" },
      { name: "JavaFX", used: "Compass 360" },
      { name: "JUnit", used: "Compass 360, Cairn" },
      { name: "pytest", used: "Carryover" },
      { name: "HTML/CSS", used: "EV Revolution" },
      { name: "Agile/Scrum", used: "Dune Dragon" },
    ],
  },
];

export const beyond: { title: string; summary: string; icon: IconName; items: { meta: string; title: string; text: string }[] }[] = [
  {
    title: "Awards & recognition",
    summary: "Academic recognition at Arizona State University.",
    icon: "check",
    items: [
      { meta: "Arizona State University", title: "Dean’s List", text: "Recognized for academic performance." },
      { meta: "Arizona State University", title: "Sun Award", text: "Arizona State University recognition." },
    ],
  },
  {
    title: "Hackathons",
    summary: "Team builds with real partners and real users in mind.",
    icon: "agents",
    items: [
      { meta: "2026 · Team Aureon", title: "Cubbie Hackathon", text: "Built Freebie Radar, a Cubbie Skill tested on a real account." },
      { meta: "2026 · Team Haven", title: "North American AI Challenge for Neurodiverse Learning", text: "Built Carryover with First Place AZ as Challenge Partner." },
    ],
  },
  {
    title: "Community",
    summary: "Groups I contribute to on campus.",
    icon: "people",
    items: [
      { meta: "Adobe", title: "Adobe Student Ambassador", text: "Campus ambassador." },
      { meta: "ASU", title: "Software Developer Association", text: "Member." },
      { meta: "ASU", title: "Women in CS", text: "Member." },
    ],
  },
];
