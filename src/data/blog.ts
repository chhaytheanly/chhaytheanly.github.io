import type { BlogContent, BlogPost } from '../types/blog';

/**
 * BLOG / DISPATCH HEADER & ARTICLES
 *
 * Add new news updates, engineering write-ups, or tutorials to `blogPosts`.
 * Each post supports structured `blocks`:
 * - paragraph, heading, quote, callout, list, code, and image.
 */
export const blogMeta: BlogContent = {
  kicker: '// FILE 05 — DISPATCH & ARTICLES',
  heading: ['SIGNAL', 'CHRONICLES'],
  lede: 'Field notes on AI infrastructure, model optimization, backend architecture, and project announcements.',
};

export const blogPosts: BlogPost[] = [
  {
    id: 'portfolio-launch-2026',
    slug: 'launching-p3r-portfolio-and-dispatch-feed',
    title: 'LAUNCHING THE TARTARUS PORTFOLIO & DISPATCH FEED',
    subtitle: 'Why I built a Persona 3 Reload inspired interface for engineering work and technical writing',
    excerpt:
      'Introducing a high-contrast, keyboard-driven portfolio and a dedicated publishing space for news, research notes, and architecture deep dives.',
    category: 'NEWS',
    tags: ['ANNOUNCEMENT', 'REACT', 'GSAP', 'DESIGN SYSTEM'],
    publishedAt: '2026-12-06',
    featured: true,
    accent: 'cyan',
    blocks: [
      {
        type: 'paragraph',
        text: 'Welcome to the Dispatch Feed. Alongside showcasing projects and academic work, this section is where I publish announcements, engineering post-mortems, and notes from building AI and backend systems.',
      },
      {
        type: 'callout',
        title: 'AUTHORING FORMAT',
        text: 'Every article in src/data/blog.ts is composed from structured blocks—headings, paragraphs, callouts, quotes, lists, images, and copyable code snippets—so new posts can be written directly in TypeScript with full type safety.',
        tone: 'yellow',
      },
      {
        type: 'heading',
        text: 'Performance-First Motion Rules',
      },
      {
        type: 'paragraph',
        text: 'The visual language takes cues from Persona 3 Reload: hard offset shadows, sharp clipped polygons, electric cyan and alert yellow contrast, and snappy transitions capped under 500ms. To keep interactions locked at 60 FPS, animations target GPU-composited properties only (`transform` and `opacity`).',
      },
      {
        type: 'list',
        items: [
          'Keyboard-first navigation across sections (`1–6`, arrow keys, and `ESC`).',
          'Direct deep-linking to articles via `#/blog/<slug>` URLs.',
          'Dedicated reader mode with live scroll progress and prev/next dispatch cycling.',
        ],
      },
    ],
  },
  {
    id: 'onnx-conveyor-inference',
    slug: 'optimizing-small-object-vision-for-edge-inference',
    title: 'OPTIMIZING SMALL-OBJECT VISION FOR REAL-TIME EDGE INFERENCE',
    subtitle: 'Engineering notes from benchmarking detectors against dense industrial conveyor streams',
    excerpt:
      'How simplifying model heads, exporting to ONNX Runtime, and decoupling API telemetry keep frame latency predictable on modest hardware.',
    category: 'AI & ML',
    tags: ['COMPUTER VISION', 'PYTORCH', 'ONNX', 'OPTIMIZATION'],
    publishedAt: '2026-11-18',
    accent: 'yellow',
    blocks: [
      {
        type: 'paragraph',
        text: 'Off-the-shelf object detectors often look great on general benchmarks while struggling on dense, overlapping industrial parts. High input resolution balloons memory bandwidth, while non-maximum suppression becomes a bottleneck when hundreds of tiny objects cluster together.',
      },
      {
        type: 'heading',
        text: 'Separating Training Flexibility from Serving Runtime',
      },
      {
        type: 'paragraph',
        text: 'Training in PyTorch makes experimentation fast, but serving raw eager-mode models in production introduces unnecessary Python overhead. Exporting validated checkpoints to ONNX lets the inference worker execute fused operators cleanly while keeping the API layer responsive.',
      },
      {
        type: 'code',
        language: 'python',
        caption: 'Minimal PyTorch-to-ONNX export pattern with dynamic batch axis',
        code: `import torch

model.eval()
dummy_input = torch.randn(1, 3, 640, 640)

torch.onnx.export(
    model,
    dummy_input,
    "detector.onnx",
    input_names=["images"],
    output_names=["predictions"],
    dynamic_axes={"images": {0: "batch"}, "predictions": {0: "batch"}},
    opset_version=17,
)`,
      },
      {
        type: 'quote',
        text: 'If an optimization adds complexity without measurable gains in latency, throughput, or clarity, it does not ship.',
        attribution: 'Core Engineering Rule',
      },
      {
        type: 'paragraph',
        text: 'Once inference runs in a predictable latency budget, streaming counts and batch telemetry to an Express or FastAPI layer becomes straightforward—operators see live conveyor state without stalls.',
      },
    ],
  },
  {
    id: 'rbac-docker-pipelines',
    slug: 'designing-predictable-rbac-apis-and-ci-pipelines',
    title: 'DESIGNING PREDICTABLE RBAC APIS & MULTI-STAGE DOCKER PIPELINES',
    subtitle: 'Lessons from building modular NestJS services and automated deployment workflows',
    excerpt:
      'Structuring role guards, keeping container images lean with multi-stage builds, and making CI failures noisy early.',
    category: 'SYSTEMS',
    tags: ['NESTJS', 'DOCKER', 'CI/CD', 'BACKEND'],
    publishedAt: '2026-10-29',
    accent: 'cyan',
    blocks: [
      {
        type: 'paragraph',
        text: 'Academic and enterprise portals rarely fail because of exotic traffic spikes—they fail when permissions drift across endpoints or when manual deployments diverge from what was tested.',
      },
      {
        type: 'heading',
        text: '1. Keep Authorization Declarative',
      },
      {
        type: 'paragraph',
        text: 'Co-locating role metadata directly with route handlers ensures every new endpoint declares who is allowed to invoke it. Combined with typed DTO validation at the boundary, invalid payloads fail before touching persistence.',
      },
      {
        type: 'heading',
        text: '2. Multi-Stage Builds Shrink Surface Area',
      },
      {
        type: 'code',
        language: 'dockerfile',
        caption: 'Lean multi-stage Node/NestJS runtime image',
        code: `FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
CMD ["node", "dist/main.js"]`,
      },
      {
        type: 'callout',
        title: 'DEPLOYMENT CHECKLIST',
        text: 'Run type-checking, linting, and unit tests in CI before building the production image, and pin base image tags for reproducible rollbacks.',
        tone: 'cyan',
      },
    ],
  },
  {
    id: 'low-resource-khmer-ocr-notes',
    slug: 'preprocessing-notes-for-low-resource-khmer-ocr',
    title: 'PREPROCESSING NOTES FOR LOW-RESOURCE KHMER OCR',
    subtitle: 'Why geometric conditioning and clean binarization matter before touching the neural model',
    excerpt:
      'Combining OpenCV document cleanup with transfer-learned vision-language pipelines when labeled script data is scarce.',
    category: 'DEVLOG',
    tags: ['OCR', 'OPENCV', 'HUGGINGFACE', 'KHMER NLP'],
    publishedAt: '2026-09-14',
    accent: 'red',
    blocks: [
      {
        type: 'paragraph',
        text: 'Complex scripts with stacked consonants and diacritics suffer disproportionately from skewed scans, uneven lighting, and JPEG artifacts. Before scaling model size, fixing the input distribution often yields the biggest accuracy jump.',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          'Deskew and perspective-correct warped mobile captures first.',
          'Apply adaptive denoising and illumination normalization to preserve thin vowel marks.',
          'Batch inference on CUDA behind FastAPI endpoints so OCR and downstream TTS share a clean pipeline.',
        ],
      },
      {
        type: 'paragraph',
        text: 'Pairing clean OpenCV preprocessing with fine-tuned HuggingFace models turns brittle document scans into reliable inputs for Khmer text-to-speech synthesis.',
      },
    ],
  },
];

export const blogCategories = ['ALL', 'NEWS', 'AI & ML', 'SYSTEMS', 'DEVLOG'] as const;
