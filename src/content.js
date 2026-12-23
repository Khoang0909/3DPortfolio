// Everything the site says lives here. Edit this file to change projects,
// roles or skills; the 3D graph and the page both read from it.

export const profile = {
  name: "Kenneth Hoang",
  github: "https://github.com/Khoang0909",
  linkedin: "https://www.linkedin.com/in/kenneth-hoang05/",
};

export const about = {
  title: "The person behind it",
  lead: "I'm Kenneth, a computer science student at the University of Georgia. I graduate in May 2027.",
  points: [
    "I built the interfaces for Georgia's largest hackathon, used by more than 500 people.",
    "I run a student group where finance meets technology. We've held 15 workshops for over 300 students.",
    "I spent fall 2026 at Gulfstream Aerospace, where I designed the project cycle the team now uses.",
  ],
};

export const featured = [
  {
    id: "study-buddy",
    name: "AI Study Buddy",
    status: "Live",
    summary:
      "A study assistant you can type or talk to. It tutors you on a topic, writes quizzes to test you, and remembers your progress between visits.",
    facts: [
      "Tutoring chat and quizzes run on Llama 3.3 70B through a nine-endpoint Cloudflare Workers API.",
      "Chat history, streaks and quiz scores persist in Durable Objects backed by SQLite.",
      "Voice mode uses Deepgram to turn speech into text and read the answers back.",
    ],
    built: "TypeScript, React, Cloudflare Workers, Durable Objects, Workers AI, Deepgram",
    flowTitle: "What happens when you ask out loud",
    flow: [
      { name: "Listen", text: "Deepgram's Nova-3 model turns your recording into text." },
      { name: "Remember", text: "A Durable Object adds it to the session's history in SQLite." },
      { name: "Think", text: "Llama 3.3 70B reads that history and writes the answer." },
      { name: "Speak", text: "Deepgram's Aura-2 voice reads the answer back to you." },
    ],
    links: [
      { label: "Open the app", href: "https://ai-study-buddy.pages.dev" },
      { label: "Code on GitHub", href: "https://github.com/Khoang0909/AI-Study-Buddy" },
    ],
    image: "/shots/study-buddy.webp",
    alt: "AI Study Buddy's voice mode, with a button to start recording a question",
    size: [1200, 570],
  },
  {
    id: "cleatbook",
    name: "Cleatbook",
    status: "In progress",
    summary:
      "A play-money sports prediction market, planned on top of a limit order book and matching engine I am writing in C++20.",
    facts: [
      "The design and a clickable mockup of the trading screens are done.",
      "The build runs GoogleTest in CI, including a pass with address and undefined-behavior sanitizers.",
      "The engine is being written now: price-time priority matching first, then latency benchmarks.",
    ],
    built: "C++20, CMake, GoogleTest, GitHub Actions, JavaScript",
    flowTitle: "How a bet is designed to work",
    flow: [
      { name: "Price", text: "You buy Yes at 62, which means you think the chance is at least 62%." },
      { name: "Queue", text: "Your order joins the book behind earlier orders at the same price." },
      { name: "Match", text: "It trades when someone takes the other side. Best price first, then oldest." },
      { name: "Pay out", text: "The winning side gets 100 points a contract. The losing side gets nothing." },
    ],
    links: [
      { label: "Try the mockup", href: "https://khoang0909.github.io/cleatbook/" },
      { label: "Code on GitHub", href: "https://github.com/Khoang0909/cleatbook" },
    ],
    image: "/shots/cleatbook.webp",
    screen: "design mockup",
    note: "Simulated market. Prices are made up.",
    alt: "Cleatbook design: a game split between the Eagles at 62 and the Cowboys at 38, with an order form",
    size: [1200, 759],
  },
  {
    id: "job-tracker",
    name: "UGA Job Tracker",
    status: "In progress",
    summary:
      "A place for UGA students to search jobs and internships around Athens and keep track of every application.",
    facts: [
      "Seven routes in Next.js, with pages that change once you sign in.",
      "Mobile-first layouts with keyboard navigation and ARIA labels.",
      "The app runs on sample data today. An Express API on PostgreSQL is being built to replace it, with tests in CI.",
    ],
    built: "TypeScript, Next.js, React, Express, PostgreSQL, Vitest",
    flowTitle: "Following one application",
    flow: [
      { name: "Search", text: "Filter jobs by title, type and location." },
      { name: "Apply", text: "Add a job to your list with one button." },
      { name: "Track", text: "Move it to Interview, Offer or Rejected as you hear back." },
      { name: "Note", text: "Keep your own notes beside each application." },
    ],
    links: [{ label: "Code on GitHub", href: "https://github.com/Khoang0909/job-tracker" }],
    image: "/shots/job-tracker.webp",
    alt: "UGA Job Tracker's job search page, listing a software engineering internship",
    size: [1200, 750],
  },
];

export const smaller = [
  {
    id: "drive-clone",
    name: "Google Drive Clone",
    summary:
      "File storage in the browser. You sign in with Google, upload a file, and it appears in your drive right away.",
    built: "React, Firebase, OAuth 2.0",
    links: [
      { label: "Code on GitHub", href: "https://github.com/OreoSu6oi/google-drive-clone-build" },
    ],
    image: "/shots/drive-clone.webp",
    alt: "The Drive clone's upload window over an empty drive",
    size: [1200, 572],
  },
  {
    id: "notes-app",
    name: "Generative-AI Notes App",
    summary:
      "Built at the UGAHacks X hackathon. It transcribes a lecture as it happens and turns it into summarized class notes, with facial recognition and storage through Pinata. The code is private.",
    built: "JavaScript, React, speech-to-text, Pinata",
    alt: "Drawing of a sound wave turning into written notes",
    links: [],
  },
];

export const roles = [
  {
    id: "gulfstream",
    org: "Gulfstream Aerospace",
    title: "Collegiate Project Manager Intern",
    when: "Aug 2026 to Dec 2026",
    text: "Studied how more than ten project managers work and designed a standard project cycle the team now uses. Supported 12 communications and technical projects.",
  },
  {
    id: "ugahacks",
    org: "UGAHacks",
    title: "Frontend/UX Engineer",
    when: "Sept 2024 to June 2025",
    text: "Built the React and Next.js interfaces for Georgia's largest hackathon, used by more than 500 participants, along with an accessible component library.",
  },
  {
    id: "devs-wall-street",
    org: "Devs On Wall Street",
    title: "Program Manager",
    when: "Jan 2024 to present",
    text: "Run a UGA student group where finance meets technology: 15 technical workshops for over 300 students, with speakers from Citadel and Google.",
  },
  {
    id: "invadedlands",
    org: "InvadedLands",
    title: "Software Engineer Intern",
    when: "Dec 2023 to June 2024",
    text: "Automated monthly financial reports in Python, cutting hours of work to minutes, and designed DynamoDB schemas that made data retrieval about 20% faster.",
  },
];

// Graph: node positions are hand-placed so the three featured projects sit far
// enough apart for the camera to travel between them.
export const nodes = [
  { id: "study-buddy", kind: "project", label: "AI Study Buddy", at: [-6.2, 3.0, 2.2], color: "#35c9f0", links: ["react", "typescript", "cloudflare", "llama", "speech"] },
  { id: "cleatbook", kind: "project", label: "Cleatbook", at: [6.6, 3.4, 0.6], color: "#3ddc84", links: ["cpp", "googletest", "javascript"] },
  { id: "job-tracker", kind: "project", label: "UGA Job Tracker", at: [0.8, -4.6, 3.0], color: "#ff9f1c", links: ["next", "typescript", "react", "node", "postgres"] },
  { id: "drive-clone", kind: "project", label: "Google Drive Clone", at: [-6.8, -3.4, -2.2], color: "#7d86ff", links: ["react", "firebase", "javascript"] },
  { id: "notes-app", kind: "project", label: "Notes App", at: [0.4, 5.6, -3.2], color: "#d06bff", links: ["speech", "react", "javascript"] },

  { id: "ugahacks", kind: "role", label: "UGAHacks", at: [-2.4, -1.4, 5.0], color: "#ff5d5d", links: ["react", "typescript", "next"] },
  { id: "invadedlands", kind: "role", label: "InvadedLands", at: [7.6, -3.2, -2.0], color: "#ff5d5d", links: ["python", "aws"] },
  { id: "devs-wall-street", kind: "role", label: "Devs On Wall Street", at: [5.4, -0.6, -5.2], color: "#ff5d5d", links: ["pm"] },
  { id: "gulfstream", kind: "role", label: "Gulfstream", at: [9.2, 0.6, -3.4], color: "#ff5d5d", links: ["pm"] },

  { id: "react", kind: "skill", label: "React", at: [-2.6, 0.6, 0.2] },
  { id: "typescript", kind: "skill", label: "TypeScript", at: [-1.8, 1.9, 3.6] },
  { id: "javascript", kind: "skill", label: "JavaScript", at: [1.4, 1.8, -2.6] },
  { id: "cloudflare", kind: "skill", label: "Cloudflare Workers", at: [-9.4, 4.2, 0.4] },
  { id: "llama", kind: "skill", label: "Llama 3.3", at: [-8.4, 1.0, 4.0] },
  { id: "speech", kind: "skill", label: "Speech to text", at: [-3.4, 5.4, -0.6] },
  { id: "cpp", kind: "skill", label: "C++", at: [9.6, 4.6, 1.8] },
  { id: "googletest", kind: "skill", label: "GoogleTest", at: [6.0, 6.2, -1.0] },
  { id: "next", kind: "skill", label: "Next.js", at: [-1.4, -3.4, 5.4] },
  { id: "node", kind: "skill", label: "Node.js", at: [3.4, -5.8, 0.6] },
  { id: "postgres", kind: "skill", label: "PostgreSQL", at: [3.6, -3.2, 4.6] },
  { id: "firebase", kind: "skill", label: "Firebase", at: [-9.2, -4.6, -0.6] },
  { id: "python", kind: "skill", label: "Python", at: [9.4, -4.8, 0.2] },
  { id: "aws", kind: "skill", label: "AWS DynamoDB", at: [5.8, -5.4, -3.4] },
  { id: "pm", kind: "skill", label: "Project management", at: [7.6, 1.8, -6.2] },
];

export const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n]));

export const edges = nodes.flatMap((n) => (n.links ?? []).map((to) => [n.id, to]));

export const neighbors = (id) =>
  edges.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []));
