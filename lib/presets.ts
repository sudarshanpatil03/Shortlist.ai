export { SEED_MCQS } from "@/lib/seed-data/mcqs";
export { SEED_CODING_PROBLEMS } from "@/lib/seed-data/problems";

export interface PresetJobDescription {
  id: string;
  title: string;
  company: string;
  description: string;
}

export const PRESET_JDS: PresetJobDescription[] = [
  {
    id: "sde1-fullstack",
    title: "SDE-1 Full Stack Engineer",
    company: "ScaleFlow Cloud",
    description: `Role: Software Development Engineer I (Full Stack)
Requirements:
- Strong proficiency in TypeScript, React, Next.js (App Router), Node.js, and PostgreSQL/Prisma.
- Experience designing REST/GraphQL APIs, Redis caching, rate limiting, and JWT/OAuth2 authentication.
- Familiarity with Docker, CI/CD pipelines (GitHub Actions), automated testing (Jest/Playwright), and AWS (EC2, S3, CloudFront).
- Solid foundation in Data Structures & Algorithms, SQL query optimization, and observability (logging/metrics).
- Track record of shipping production features with measurable latency, throughput, or conversion impact.`,
  },
  {
    id: "frontend-dev",
    title: "Frontend Developer (React / Next.js)",
    company: "PixelForge Studio",
    description: `Role: Frontend Developer
Requirements:
- Deep expertise in React 18/19, TypeScript, Next.js, Tailwind CSS, and state management (Zustand/Redux Toolkit/TanStack Query).
- Strong understanding of Core Web Vitals (LCP, INP, CLS), code splitting, accessibility (WCAG 2.1 AA), and responsive design.
- Experience building interactive data visualizations, WebSockets/SSE streaming UIs, and component libraries.
- Testing experience with Vitest, React Testing Library, and Playwright E2E tests.`,
  },
  {
    id: "backend-python-node",
    title: "Backend Engineer (Python / Node.js)",
    company: "DataPulse Systems",
    description: `Role: Backend Software Engineer
Requirements:
- 0-2 years experience building high-throughput microservices in Python (FastAPI/Django) or Node.js (Express/NestJS) with TypeScript.
- Strong command of PostgreSQL indexing, transactions, Redis queues/caching, and message brokers (Kafka or RabbitMQ).
- Experience with Docker, Kubernetes basics, Terraform, CI/CD, and structured logging/Prometheus metrics.
- Understanding of distributed systems patterns: idempotency, retries with exponential backoff, circuit breakers, and rate limiting.`,
  },
];
