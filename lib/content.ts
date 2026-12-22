import type { PlateLb } from "./plates";

export const links = {
  email: "kevinatapattu@gmail.com",
  github: "https://github.com/kevinAtapattu",
  linkedin: "https://www.linkedin.com/in/kevinatapattu/",
  resume: "/kevin_atapattu_resume.pdf"
};

export type Shot = { src: string; alt: string; width: number; height: number };

export type Job = {
  org: string;
  role: string;
  dates: string;
  place?: string;
  stack: string;
  plate: PlateLb;
  points: string[];
  link?: { href: string; text: string };
  shots?: Shot[];
};

export const jobs: Job[] = [
  {
    org: "IBM",
    role: "Software Engineer Intern",
    dates: "Sep 2025 to present",
    place: "Toronto",
    stack: "Ruby on Rails, Docker, Kubernetes, PostgreSQL, TypeScript",
    plate: 55,
    points: [
      "I built an AI dubbing pipeline in Ruby and Python with OpenAI Whisper. It translates video into 50+ languages, and it enabled a partnership that brought on 10,000+ international users.",
      "I built a newsletter platform in Rails with scheduling, one-click unsubscribe, and open, click and bounce tracking. It saves $1,000+ a month.",
      "I moved 100+ portals from a paid monitoring tool to IBM Instana. A deploy hook now registers new portals on every release, which saves $500 a month.",
      "I built the Activities learning feature in Ruby. It runs across 150+ portals that serve 10M+ learners."
    ]
  },
  {
    org: "Musaic",
    role: "Founding Engineer",
    dates: "May 2026 to present",
    place: "Toronto",
    stack: "React Native, Expo, TypeScript, Supabase, PostgreSQL, Deno, Spotify API",
    plate: 45,
    points: [
      "We launched a social music journal, built with React Native and Supabase. It has 200+ users.",
      "I put authorization in Postgres row-level security, so the app can talk to Supabase directly and the database still decides who sees what.",
      "I built song search on Spotify OAuth and Apple Music charts. Tokens are exchanged on the server, so credentials never reach the phone.",
      "I shipped realtime direct messages, with push notifications from a Deno edge function."
    ],
    link: {
      href: "https://apps.apple.com/ca/app/musaic-the-music-sharing-app/id6773038416",
      text: "Musaic on the App Store"
    },
    shots: [
      { src: "/shots/musaic-explore.webp", alt: "Musaic's explore page, with genre tags and a shared song", width: 621, height: 1344 },
      { src: "/shots/musaic-home.webp", alt: "Musaic's home feed in dark mode, with the daily prompt", width: 621, height: 1344 }
    ]
  },
  {
    org: "Anvil",
    role: "Software Engineer Intern",
    dates: "Jan to May 2025",
    place: "Ottawa",
    stack: "Python, Django, DRF, PostgreSQL, Elasticsearch",
    plate: 35,
    points: [
      "I built an API validation class that rejects unexpected fields, so malformed payloads never reach the database.",
      "I wrote PyTest unit tests for the API and got coverage to 80%."
    ]
  },
  {
    org: "Okami",
    role: "Founder",
    dates: "2020 to 2022",
    stack: "React, JavaScript, video, graphic design",
    plate: 25,
    points: [
      "I started a video and graphic design studio when I was 15, and it made $40k+ before I finished high school.",
      "I built the studio's portfolio site in React to show clients the work."
    ]
  }
];

export type Project = {
  name: string;
  summary: string;
  stack: string;
  href: string;
  facts: { figure: string; detail: string }[];
  shot?: Shot;
};

export const projects: Project[] = [
  {
    name: "Tesla Hub",
    summary: "A self-hosted dashboard for my Tesla. It streams data from the car, times my runs and sets the cabin climate by voice.",
    stack: "Go, PostgreSQL, Docker, Protobuf, ZeroMQ, Claude API, Tailscale, htmx",
    href: "https://github.com/kevinAtapattu/tesla-hub",
    facts: [
      { figure: "13 signals", detail: "streamed from the car every second into PostgreSQL" },
      { figure: "0–100 km/h", detail: "times, top speed and peak g-force for every trip, with routes drawn as speed heatmaps" },
      { figure: "Hey Siri", detail: "sets the climate from live weather and my preferences, using Claude and signed vehicle commands" }
    ],
    shot: {
      src: "/shots/tesla-hub.webp",
      alt: "A Tesla Hub drive report: 0 to 100 km/h in 5.8 seconds, with split times, peak g-force, power and a tyre rating for how hard the drive was",
      width: 992,
      height: 777
    }
  },
  {
    name: "Copytrade",
    summary: "A crypto engine that ranks 50+ Solana wallets and copies the top trader in real time. It earned a 68% return in simulation.",
    stack: "Go, PostgreSQL, Redis, WebSockets, Next.js, TypeScript, Docker",
    href: "https://github.com/kevinAtapattu/copytrade",
    facts: [
      { figure: "7 services", detail: "written in Go, from wallet ranking to trade mirroring" },
      { figure: "Within 0.1%", detail: "of real trade prices, after I reverse-engineered the undocumented PumpSwap exchange from raw transactions" },
      { figure: "85x less data", detail: "after I capped each trader's feed and batched 50 lookups per request, at $0 cost" }
    ]
  },
  {
    name: "5080Finder",
    summary: "A Python script that watched store stock for RTX 5080 and 5090 cards. It's how I beat the scalpers.",
    stack: "Python, web scraping, Discord webhooks",
    href: "https://github.com/kevinAtapattu/5080Finder",
    facts: [
      { figure: "Every 3 min", detail: "it checked the stores I picked" },
      { figure: "Discord ping", detail: "when a card showed up in stock" },
      { figure: "Got the card", detail: "in the first week of release" }
    ]
  }
];

export const lifts = [
  { name: "Squat", lb: 445 },
  { name: "Bench", lb: 300 },
  { name: "Deadlift", lb: 500 }
];

export const skills = [
  { group: "Languages", items: "Python, Go, TypeScript, JavaScript, Java, Ruby, C/C++, Swift, SQL" },
  { group: "Frameworks", items: "React, React Native, Next.js, Node.js, Express, Rails, Django, FastAPI, PyTorch" },
  { group: "Tools", items: "Git, Docker, Kubernetes, Jenkins, Linux, Playwright, PyTest, Jest" },
  { group: "Cloud and data", items: "AWS, PostgreSQL, Redis, MongoDB, Supabase, Elasticsearch" },
  { group: "Concepts", items: "REST APIs, CI/CD, multi-tenant architecture, recommendation systems, LLMs" }
];
