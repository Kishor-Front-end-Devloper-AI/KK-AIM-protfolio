export interface CourseModule {
  code: string;
  name: string;
  focus: string;
  status: "completed" | "active";
}

export interface StageConfig {
  id: string;
  index: string;
  route: string;
  label: string;
  shortLabel: string;
  semester: string;
  title: string;
  subtitle: string;
  description: string;
  xOffset: number;
  animationClip:
    | "desk_coding"
    | "graph_inspecting"
    | "console_monitoring"
    | "dossier_reading"
    | "overview_idle";
  accent: "cyan" | "emerald" | "amber";
  kpis: { label: string; value: string; tone: "emerald" | "cyan" | "amber" }[];
  modules: CourseModule[];
}

export interface ProjectEntry {
  id: string;
  title: string;
  shortTitle: string;
  category: "AI & Agents" | "AI & IoT" | "AI Outreach" | "Healthcare" | "Commerce" | "Campus";
  stack: string[];
  url: string;
  urlLabel: string;
  summary: string;
  bullets: string[];
  featuredInResume: boolean;
  status: "Live" | "Capstone";
}

export const CANDIDATE = {
  name: "Kamarthi Kishor",
  headline: "AI & Machine Learning Engineer | Web & AI Builder",
  diplomaSubtitle: "Final-Year AI & ML Diploma Student (SBTET AP C-23)",
  location: "Pattikonda, Kurnool, Andhra Pradesh, India",
  phone: "+91-8688920429",
  email: "kamarthikishor118@gmail.com",
  github: "https://github.com/Kishor-Front-end-Devloper-AI",
  githubDisplay: "github.com/Kishor-Front-end-Devloper-AI",
  linkedin: "https://www.linkedin.com/in/kishor-k-b02610363",
  linkedinDisplay: "linkedin.com/in/kishor-k-b02610363",
  outreachUrl: "https://kishor-ai-consultant.netlify.app",
  outreachDisplay: "kishor-ai-consultant.netlify.app",
  summary:
    "Final-year Diploma student in Artificial Intelligence & Machine Learning (82.0% aggregate) building practical web and AI systems. Created live apps across agentic AI workspaces, healthcare portals, print workflows, and campus administration using Python, Streamlit, Gemini API, HTML, CSS, JavaScript, Lovable, and Netlify.",
  education: [
    {
      degree: "Diploma in Artificial Intelligence & Machine Learning (SBTET AP C-23)",
      institution: "Government Polytechnic, Bethamcherla, Andhra Pradesh",
      status: "Final Semester (Ongoing)",
      aggregate: "82.0% (Previous Semesters)",
      coursework:
        "Python, Web Technologies, Relational DBMS, MongoDB, Java (OOP), C & Data Structures, AI & PROLOG, Machine Learning, NLP, Neural Networks, IoT, Big Data & Cloud",
    },
    {
      degree: "Secondary School Certificate (10th Standard)",
      institution: "St. Joseph's E.M. High School, Pattikonda, Andhra Pradesh",
      status: "Completed",
      aggregate: "75.0%",
      coursework: "Mathematics, Physical Sciences, English",
    },
  ],
  outreach: {
    role: "Student AI Educator & Speaker — School AI Awareness Initiative",
    url: "https://kishor-ai-consultant.netlify.app",
    displayUrl: "kishor-ai-consultant.netlify.app",
    bullets: [
      "Conducted interactive sessions introducing school students to foundational AI concepts and practical AI tools.",
      "Documented live outreach workshops, sessions, and milestones on a dedicated web portfolio.",
    ],
  },
  skillGroups: [
    {
      label: "AI, ML & Data",
      items: [
        "Python",
        "Gemini API",
        "Streamlit",
        "Machine Learning (SVM, RF, K-Means)",
        "NLP",
        "ANN & Deep Learning",
        "PROLOG",
      ],
    },
    {
      label: "Frontend & Prototyping",
      items: [
        "HTML5",
        "CSS3",
        "JavaScript",
        "Responsive UI/UX",
        "Web Animations",
        "Lovable",
        "Netlify",
      ],
    },
    {
      label: "Systems & Databases",
      items: [
        "SQL / PL-SQL (Oracle)",
        "MongoDB (NoSQL)",
        "Java (OOP)",
        "C & Data Structures",
        "IoT",
        "Big Data & Cloud",
      ],
    },
    {
      label: "Engineering Workflow",
      items: ["Git", "GitHub", "Agile / SDLC", "Prompt Engineering", "Web Hosting & Deployment"],
    },
  ],
};

export const STAGES: StageConfig[] = [
  {
    id: "foundations",
    index: "01",
    route: "/",
    label: "01. FOUNDATIONS",
    shortLabel: "Foundations",
    semester: "Year 1 & Sem III · SBTET AP C-23",
    title: "Core CS, Data Structures & Databases",
    subtitle: "Algorithmic thinking, OOP, and structured data engines",
    description:
      "Built the engineering base across C pointers and trees, Java OOP, Oracle SQL/PL-SQL, MongoDB, operating systems, and discrete graph probability.",
    xOffset: 0,
    animationClip: "desk_coding",
    accent: "cyan",
    kpis: [
      { label: "DIPLOMA AGGREGATE", value: "82.0%", tone: "emerald" },
      { label: "CURRICULUM", value: "SBTET C-23", tone: "cyan" },
      { label: "CORE MODULES", value: "07 CLEARED", tone: "emerald" },
    ],
    modules: [
      { code: "AIM-102", name: "Engineering Mathematics-I", focus: "Linear algebra & calculus", status: "completed" },
      { code: "AIM-106", name: "C & Data Structures", focus: "BST, stacks, queues, graphs", status: "completed" },
      { code: "AIM-301", name: "Graph Theory & Probability", focus: "Trees, traversal & distributions", status: "completed" },
      { code: "AIM-302", name: "Java OOP", focus: "Inheritance, interfaces, collections", status: "completed" },
      { code: "AIM-303", name: "Operating Systems", focus: "Scheduling, memory & concurrency", status: "completed" },
      { code: "AIM-305", name: "DBMS & MongoDB", focus: "Oracle SQL/PL-SQL & NoSQL docs", status: "completed" },
      { code: "AIM-307", name: "Cyber Security", focus: "Network defense & protocols", status: "completed" },
    ],
  },
  {
    id: "ai-ml-lab",
    index: "02",
    route: "/ai-ml-lab",
    label: "02. AI & ML LAB",
    shortLabel: "AI & ML Lab",
    semester: "Sem IV · Heuristic Search & Classical ML",
    title: "Search Heuristics, PROLOG & ML Models",
    subtitle: "Interactive state-space search and decision boundaries",
    description:
      "Applied Python and PROLOG to A* pathfinding, Minimax game trees, Fuzzy Logic control, and supervised/unsupervised ML algorithms (SVM, Random Forest, K-Means).",
    xOffset: 18,
    animationClip: "graph_inspecting",
    accent: "amber",
    kpis: [
      { label: "SEARCH ENGINE", value: "A* / MINIMAX", tone: "amber" },
      { label: "CLASSIFIERS", value: "SVM · RF · K-MEANS", tone: "cyan" },
      { label: "PRIMARY STACK", value: "PYTHON + PROLOG", tone: "emerald" },
    ],
    modules: [
      { code: "AIM-401", name: "Web Technologies", focus: "HTML5, CSS3, JS & DOM workflows", status: "completed" },
      { code: "AIM-402", name: "Python Programming", focus: "Scripting, NumPy & data pipelines", status: "completed" },
      { code: "AIM-403", name: "Artificial Intelligence", focus: "A* search, Minimax & Fuzzy Logic", status: "completed" },
      { code: "AIM-409", name: "PROLOG Reasoning", focus: "Symbolic rules & backtracking", status: "completed" },
      { code: "AIM-404", name: "Software Engineering", focus: "Agile sprints & SDLC testing", status: "completed" },
      { code: "AIM-405", name: "Machine Learning Fundamentals", focus: "SVM, Random Forest, K-Means", status: "completed" },
    ],
  },
  {
    id: "neural-iot",
    index: "03",
    route: "/neural-iot",
    label: "03. NEURAL & IOT",
    shortLabel: "Neural & IoT",
    semester: "Sem V & VI · Deep Learning & AURA Capstone",
    title: "Neural Pipelines, NLP & IoT Telemetry",
    subtitle: "AURA offline-first modular AI & IoT architecture",
    description:
      "Combined Artificial Neural Networks, NLP pipelines, IoT telemetry streams, and Big Data concepts into real-time inference and anomaly-routing workflows.",
    xOffset: 36,
    animationClip: "console_monitoring",
    accent: "emerald",
    kpis: [
      { label: "CAPSTONE", value: "AURA AI + IOT", tone: "emerald" },
      { label: "PIPELINE", value: "NLP -> 3-LAYER ANN", tone: "cyan" },
      { label: "SEMESTER", value: "FINAL (ONGOING)", tone: "amber" },
    ],
    modules: [
      { code: "AIM-502", name: "Big Data & Cloud Computing", focus: "Distributed storage & cloud APIs", status: "completed" },
      { code: "AIM-503/506", name: "Natural Language Processing", focus: "Tokenization, intent & parsing", status: "completed" },
      { code: "AIM-504", name: "Internet of Things (IoT)", focus: "Edge sensors & telemetry feeds", status: "completed" },
      { code: "AIM-505", name: "ANN & Deep Learning", focus: "Multi-layer perceptrons & inference", status: "completed" },
      { code: "AIM-509", name: "Capstone Project (AURA)", focus: "Offline-first modular AI & IoT", status: "active" },
      { code: "AIM-601", name: "Industrial Training", focus: "Production deployment & QA", status: "active" },
    ],
  },
  {
    id: "archives",
    index: "04",
    route: "/archives",
    label: "04. LIVE ARCHIVES",
    shortLabel: "Live Archives",
    semester: "Deployed Engineering Portfolio",
    title: "Live AI & Web Applications",
    subtitle: "Inspectable holographic project terminals with direct launch URLs",
    description:
      "Production-hosted applications spanning an Agentic AI Workspace (AIO OS), AI outreach, healthcare portals, commercial print workflows, and campus systems.",
    xOffset: 54,
    animationClip: "dossier_reading",
    accent: "emerald",
    kpis: [
      { label: "FLAGSHIP AI", value: "AIO OS (GEMINI)", tone: "emerald" },
      { label: "DEPLOYED URLS", value: "6 LIVE + CAPSTONE", tone: "cyan" },
      { label: "HOSTING", value: "STREAMLIT · NETLIFY · LOVABLE", tone: "cyan" },
    ],
    modules: [],
  },
  {
    id: "about",
    index: "05",
    route: "/about",
    label: "05. ABOUT & OUTREACH",
    shortLabel: "About & Outreach",
    semester: "Academic Journey & Community Impact",
    title: "Education, Milestones & AI Literacy",
    subtitle: "From Pattikonda & Bethamcherla to teaching AI in schools",
    description:
      "Consistent academic growth from 75.0% in SSC to 82.0% in the AI & ML Diploma, paired with student-led AI awareness sessions and live web deployments.",
    xOffset: 72,
    animationClip: "overview_idle",
    accent: "cyan",
    kpis: [
      { label: "DIPLOMA", value: "82.0% AGGREGATE", tone: "emerald" },
      { label: "SSC (10TH)", value: "75.0% AGGREGATE", tone: "cyan" },
      { label: "OUTREACH", value: "STUDENT AI SPEAKER", tone: "emerald" },
    ],
    modules: [],
  },
];

export const PROJECTS: ProjectEntry[] = [
  {
    id: "aio-os",
    title: "AIO OS — Agentic AI Workspace",
    shortTitle: "AIO OS",
    category: "AI & Agents",
    stack: ["Python", "Streamlit", "Gemini API"],
    url: "https://agentic-ai-os.streamlit.app/",
    urlLabel: "agentic-ai-os.streamlit.app",
    summary:
      "Personal AI assistant workspace supporting plain-English and voice tasks (\"Hey rama\") to analyze uploaded files, build charts, auto-fix execution errors, and export results.",
    bullets: [
      "Built a Python and Streamlit AI workspace powered by Gemini that turns plain-English or voice prompts into charts, summaries, and file analyses.",
      "Added support for CSV, TXT, Markdown, and JSON uploads, auto-fixing execution logs, task history, and downloadable outputs.",
    ],
    featuredInResume: true,
    status: "Live",
  },
  {
    id: "aura-ai-iot",
    title: "AURA — Offline Modular AI & IoT Capstone",
    shortTitle: "AURA AI/IoT",
    category: "AI & IoT",
    stack: ["Python", "NLP", "ANN", "IoT"],
    url: "https://github.com/Kishor-Front-end-Devloper-AI",
    urlLabel: "github.com/Kishor-Front-end-Devloper-AI",
    summary:
      "SBTET C-23 Final-Year capstone concept combining edge IoT telemetry, NLP intent routing, and multi-layer neural classification with anomaly quarantine.",
    bullets: [
      "Designed an offline-first modular pipeline routing incoming NLP and IoT telemetry packets through a 3-layer neural classifier.",
      "Separated verified clean inferences from sensor anomalies in dedicated telemetry and quarantine streams.",
    ],
    featuredInResume: false,
    status: "Capstone",
  },
  {
    id: "school-ai-outreach",
    title: "School AI Awareness Portfolio",
    shortTitle: "AI Outreach Hub",
    category: "AI Outreach",
    stack: ["AI Literacy", "HTML/CSS/JS", "Netlify"],
    url: "https://kishor-ai-consultant.netlify.app",
    urlLabel: "kishor-ai-consultant.netlify.app",
    summary:
      "Portfolio and event showcase documenting live school workshops introducing students to foundational AI concepts and everyday AI tools.",
    bullets: [
      "Ran interactive sessions introducing school students to basic AI concepts and everyday AI tools.",
      "Documented session events and milestones on a dedicated Netlify-hosted portfolio site.",
    ],
    featuredInResume: true,
    status: "Live",
  },
  {
    id: "vijay-eye-hospital",
    title: "Vijay Eye Hospital — Animated Portal",
    shortTitle: "Vijay Eye Hospital",
    category: "Healthcare",
    stack: ["HTML5", "CSS3", "JavaScript", "Lovable"],
    url: "https://vijay-eye-hospital.lovable.app",
    urlLabel: "vijay-eye-hospital.lovable.app",
    summary:
      "Animation-rich healthcare web portal presenting specialist profiles, ophthalmology services, and patient appointment navigation.",
    bullets: [
      "Built an animated main hospital web portal alongside a clinical layout prototype (vijay-eye-hospital-prototype.lovable.app).",
      "Organized doctor profiles, ophthalmology service pages, and a patient appointment flow for easier navigation.",
    ],
    featuredInResume: true,
    status: "Live",
  },
  {
    id: "vijay-eye-prototype",
    title: "Vijay Eye Hospital — Clinical Prototype",
    shortTitle: "Eye Clinic Prototype",
    category: "Healthcare",
    stack: ["HTML5", "CSS3", "JavaScript", "Lovable"],
    url: "https://vijay-eye-hospital-prototype.lovable.app",
    urlLabel: "vijay-eye-hospital-prototype.lovable.app",
    summary:
      "Structured clinical prototype validating ophthalmology service architecture, specialist directories, and booking workflows.",
    bullets: [
      "Prototyped structured ophthalmology service pages and appointment intake flows before full visual animation.",
    ],
    featuredInResume: false,
    status: "Live",
  },
  {
    id: "dream-docu-flow",
    title: "Dream Docu-Flow — Print & Xerox Order App",
    shortTitle: "Dream Docu-Flow",
    category: "Commerce",
    stack: ["Web Stack", "Lovable", "Demo Checkout"],
    url: "https://dream-docu-flow.lovable.app",
    urlLabel: "dream-docu-flow.lovable.app",
    summary:
      "Digital print shop workflow web application enabling document print specification setup, live order preview, and sample checkout.",
    bullets: [
      "Created a digital print shop web app where customers can choose document print options and preview their order.",
      "Added a sample checkout flow to demonstrate online order payment.",
    ],
    featuredInResume: true,
    status: "Live",
  },
  {
    id: "gpb-portal",
    title: "Government Polytechnic Bethamcherla — Site & Portal",
    shortTitle: "GPB Portal",
    category: "Campus",
    stack: ["Web Tech", "Netlify", "Lovable"],
    url: "https://gpt-bmcl.netlify.app",
    urlLabel: "gpt-bmcl.netlify.app",
    summary:
      "Institutional college website paired with a companion student management portal for academic notices, records, and campus information.",
    bullets: [
      "Built and launched an informational website for Government Polytechnic Bethamcherla along with a companion student portal.",
      "Structured pages to keep student records, academic notices, and campus updates in one place.",
    ],
    featuredInResume: true,
    status: "Live",
  },
];
