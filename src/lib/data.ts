export interface Project {
  index: string;
  title: string;
  tags: string[];
  desc: string;
  href: string;
  accent: "coral" | "violet" | "lime" | "coral2";
}

export const PROJECTS: Project[] = [
  {
    index: "01",
    title: "Suspect - Multiplayer Social Deduction",
    tags: ["Discord.js v14", "Node.js", "REST API"],
    desc: "A real-time Discord game live in 50+ communities - secret words, sly clues, and a vote to catch the Imposter. Built the full session engine, timers and a global leaderboard from scratch.",
    href: "https://github.com/gomezdevelops/suspect",
    accent: "coral",
  },
  {
    index: "02",
    title: "Discord Automation Bot",
    tags: ["Node.js", "Discord.js", "MongoDB"],
    desc: "Officially verified by Discord. Moderation, ticketing, leveling and community tools running around the clock across multiple servers on MongoDB-backed persistence.",
    href: "https://github.com/gomezdevelops/discord-bot-toolkit",
    accent: "violet",
  },
  {
    index: "03",
    title: "Face-Recognition Attendance System",
    tags: ["Python", "Flask", "OpenCV", "dlib"],
    desc: "No more rollcalls or proxy attendance. Real-time facial encoding matched live through a webcam feed, with automatic email alerts and one-click Excel reporting for staff.",
    href: "https://github.com/gomezdevelops/attendance-management-system",
    accent: "lime",
  },
  {
    index: "04",
    title: "Full-Stack Web Application Suite",
    tags: ["React", "Next.js", "Prisma", "Supabase"],
    desc: "A run of shipped products in React & Next.js with TypeScript - Clerk and custom JWT auth, protected routes, and type-safe Prisma data layers across three different databases.",
    href: "https://github.com/gomezdevelops",
    accent: "coral2",
  },
  {
    index: "05",
    title: "Job Tracker - Career Management Application",
    tags: ["React", "Vite", "Tailwind CSS", "FastAPI", "PostgreSQL", "SQLAlchemy", "Alembic"],
    desc: "A full-stack job hunt command center - pipelines, priorities, and deadlines on one side, an AI resume-to-JD matcher with hash-based caching and skill-gap analytics on the other, all wired into a dashboard that surfaces what's actually urgent.",
    href: "https://github.com/gomezdevelops/job-tracker",
    accent: "violet",
  },
];

export interface BuildCard {
  num: string;
  title: string;
  desc: string;
}

export const BUILD_CARDS: BuildCard[] = [
  {
    num: "01",
    title: "Full-Stack Web Apps",
    desc: "End-to-end products in React, Next.js, Node & Express - real authentication, real databases, deployed and actually running in production, not just a localhost demo.",
  },
  {
    num: "02",
    title: "Bots & Automation",
    desc: "Discord bots and background systems that run 24/7 - moderation, games, and social features currently active across 50+ live communities.",
  },
  {
    num: "03",
    title: "Game Development",
    desc: "2D/3D mechanics and physics-driven gameplay built in Unity with C# - where the web-dev instinct for clean architecture meets an actual playground.",
  },
];

export const MARQUEE_ITEMS = [
  "React.js",
  "Node.js",
  "Express.js",
  "MongoDB",
  "TypeScript",
  "Next.js",
  "Unity C#",
  "PostgreSQL",
  "Prisma",
  "AWS",
  "Docker",
  "Supabase",
];

export interface TerminalCommandMeta {
  name: string;
  description: string;
}

export const TERMINAL_COMMANDS: TerminalCommandMeta[] = [
  { name: "about", description: "who is Abin, in one paragraph" },
  { name: "skills", description: "the stack, ranked honestly" },
  { name: "projects", description: "jump to selected work" },
  { name: "github", description: "pull my live GitHub stats" },
  { name: "neofetch", description: "system info, dev-style" },
  { name: "git log", description: "how this site actually got built" },
  { name: "snake", description: "yes, really. play a game." },
  { name: "contact", description: "jump to the contact section" },
  { name: "whoami", description: "ascii business card" },
  { name: "sudo hire-me", description: "for recruiters with good taste" },
  { name: "matrix", description: "you know what this does" },
  { name: "clear", description: "clear the screen" },
];

export const GIT_LOG = [
  { hash: "a1c9e2f", msg: "feat: physics-based cursor trail + raw WebGL hero shader" },
  { hash: "7fb31d0", msg: "feat: BFS vs Dijkstra vs A* pathfinding race panel" },
  { hash: "e4a08c3", msg: "feat: embed real terminal - commands, snake, live github fetch" },
  { hash: "2d99f11", msg: "feat: GSAP + Lenis smooth-scroll pass" },
  { hash: "9c0b7aa", msg: "refactor: cut resume bloat, ship projects-first layout" },
  { hash: "4e12f88", msg: "feat: initial white-theme animated portfolio scaffold" },
  { hash: "b30a774", msg: "chore: rebuild entire site as typed Next.js + React components" },
];

export const SENSE_CARDS = [
  { title: "Untested code incoming", desc: "pushing to prod on a Friday" },
  { title: "Merge conflict detected", desc: "git status is not your friend today" },
  { title: "Coffee level critical", desc: "recommend immediate refill" },
];

export const AUNT_MAY_LINES = [
  "did you eat something today?",
  "call me back, I left three voicemails.",
  "found your suit in the wash. again.",
  "be careful out there, whatever it is you do.",
  "made extra wheatcakes, come by anytime.",
  "is that a new bruise? we should talk.",
  "the news says stay indoors. so do I.",
  "you left your phone on 2% again, didn't you.",
];

export const BUGLE_TICKER = [
  { bold: "BREAKING:", rest: "Masked figure seen swinging between semicolons, refuses to comment." },
  { bold: "EXCLUSIVE:", rest: '"Fixed the bug in one shot," says eyewitness. Jameson still unimpressed.' },
  { bold: "WEATHER:", rest: "Chance of a Friday deploy holding steady at 100 percent." },
  { bold: "SCIENCE DESK:", rest: "Radioactive coffee formula remains unpatented, city demands answers." },
  { bold: "OP-ED:", rest: "Is a well typed function the real hero this city needs?" },
  { bold: "CLASSIFIEDS:", rest: "Wanted, one web fluid refill, price negotiable, ask for Spidey." },
  { bold: "EDITOR'S NOTE:", rest: "Menace or hero? This paper has not decided. Ask again Friday." },
];
