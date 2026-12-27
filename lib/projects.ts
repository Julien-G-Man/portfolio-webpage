export type ProjectDiagram = {
  /** Path under /public, e.g. '/diagrams/keystone.svg'. */
  src: string
  /** Describes what the diagram shows, for screen readers. */
  alt: string
  /** Optional narrower version shown below the md breakpoint. */
  mobileSrc?: string
  caption?: string
}

export type Project = {
  /** URL segment: /projects/<slug>. Set by hand so renaming a title never changes the URL. */
  slug: string
  title: string
  /** One line under the title on cards. */
  subtitle: string
  /** Short text for the home page featured cards. Required when featured is true. */
  blurb?: string
  /** Show on the home page. Order follows this array. */
  featured?: boolean
  /** Remove from every list and return 404 for its page, without deleting the entry. */
  hidden?: boolean
  category: string
  date: string
  image: string
  /** Lead paragraph on the project page and in link previews. */
  summary: string
  description: string
  highlights: string[]
  technologies: string[]
  /** Use '#' when there is no link. */
  github: string
  live: string
  /** Add this to a project to show an Architecture section on its page. */
  diagram?: ProjectDiagram
  /** Path of an in-browser playground for this project, e.g. '/playground/nanonet'. */
  playground?: string
}

/** Every project, in display order. The projects page, home page, project pages and sitemap all read from here. */
const allProjects: Project[] = [
  {
    slug: 'keystone',
    diagram: {
      src: '/diagrams/keystone.svg',
      alt: 'Keystone system overview. Documents are parsed with Docling, chunked (structural, recursive or semantic), embedded, and run through graph extraction, then written to ParadeDB (BM25), Qdrant (vectors) and Neo4j (knowledge graph). A question arrives through FastAPI or MCP. The LangGraph agent queries hybrid search (BM25 and vector in parallel, fused with RRF, cross-encoder reranked) and graph search for up to five decisions. The answer finalizer checks every citation and claim, and returns a verified answer with citations or abstains. A separate memory service uses Redis for recent turns and pgvector for session summaries and facts.',
      caption: 'How Keystone ingests documents and answers from them. Red paths write to the stores; grey paths read and verify.',
    },
    title: 'Keystone',
    subtitle: 'Evidence-grounded knowledge infrastructure for AI agents',
    blurb: 'Document-grounded retrieval for AI agents, with answers checked against their citations.',
    featured: true,
    category: 'AI/ML and Agents',
    date: 'November 2026 - Present',
    image: '/keystone-code.jpg',
    summary: 'Evidence-grounded knowledge infrastructure for AI agents: document ingestion, hybrid and graph retrieval, and a bounded agent that answers with verified citations.',
    description: 'Keystone gives AI agents access to knowledge they can retrieve, trace, and verify instead of relying on what a model remembers. It parses documents with Docling, chunks and indexes them across lexical, vector, and graph stores, and exposes retrieval through a FastAPI service and an MCP server. A LangGraph agent selects between hybrid search and knowledge-graph search, collects evidence, and then passes its draft through a finalization stage that checks every citation against the retrieved chunk IDs and rejects unsupported claims, abstaining when the evidence does not support an answer.',
    highlights: ['Hybrid retrieval: BM25 on PostgreSQL/ParadeDB plus Qdrant vector search, fused with Reciprocal Rank Fusion and reranked by a cross-encoder', 'Knowledge graph of entities and relationships extracted at ingestion and stored in Neo4j with links back to source chunks', 'Bounded LangGraph agent: five decisions by default, repeated tool calls with the same query rejected', 'Answer finalization that verifies citations and claims against retrieved evidence, with abstention', 'Memory service with Redis for recent conversation turns and pgvector for long-term memories', 'Exposed through both a FastAPI API and an MCP server, with tests running in GitHub Actions'],
    technologies: ['Python', 'FastAPI', 'LangGraph', 'LangChain', 'MCP', 'Docling', 'PostgreSQL', 'ParadeDB', 'Qdrant', 'Neo4j', 'Redis', 'pgvector', 'Sentence Transformers', 'OpenAI', 'Ollama', 'Docker', 'pytest'],
    github: 'https://github.com/Julien-G-Man/keystone',
    live: '#'
  },
  {
    slug: 'nanonet',
    playground: '/playground/nanonet',
    diagram: {
      src: '/diagrams/nanonet.svg',
      alt: 'NanoNet framework. Mini-batches of MNIST digits flow forward through the MLP: linear, sigmoid, linear, softmax and cross-entropy loss. Every operation records itself in the autograd engine\'s computation graph, and the backward pass applies the chain rule in reverse to get gradients. Adam turns them into weight updates for the next batch. Outputs: the trained model, loss history, predictions and 95.2% test accuracy on full MNIST. An optional on_step callback runs after every batch. Verified by hand-derived backprop and numerical gradient checks.',
      caption: 'One training step through NanoNet. Red paths carry data forward; grey paths carry gradients back and updates out.',
    },
    title: 'NanoNet',
    subtitle: 'Neural Network Framework from Scratch',
    blurb: 'A NumPy neural network framework with its own autodiff engine and Adam optimizer.',
    featured: true,
    category: 'AI/ML and Agents',
    date: 'Ongoing',
    image: '/nanonet-network.jpg',
    summary: 'An educational neural network framework built from scratch with NumPy to explore how tensor operations, gradients, and parameter updates combine into a learning system.',
    description: 'NanoNet implements the core mechanics that higher-level machine-learning frameworks abstract away. It includes a custom Tensor engine that builds computational graphs and propagates gradients, a NumPy multilayer perceptron, an alternative manually differentiated MLP, and an Adam optimizer. The project also uses numerical gradient checking and automated tests to validate the implementations. Its MNIST example reported 95.2% accuracy in the latest full evaluation, although the main goal is understanding the mechanics rather than benchmarking performance.',
    highlights: ['Custom Tensor engine with computational graph construction', 'Automatic differentiation and manual backpropagation', 'NumPy multilayer perceptron with forward pass, training, and prediction', 'Adam optimizer, cross-entropy loss, sigmoid, and softmax operations', 'Numerical gradient checking and automated tests with GitHub Actions', 'MNIST and bag-of-words examples'],
    technologies: ['Python', 'NumPy', 'Automatic Differentiation', 'Backpropagation', 'MLPs', 'Adam', 'pytest', 'GitHub Actions'],
    github: 'https://github.com/Julien-G-Man/nanonet',
    live: '#'
  },
  {
    slug: '10-day-ai-ml-engineering-agentic-systems-sprint',
    title: '10-Day AI/ML Engineering & Agentic Systems Sprint',
    subtitle: 'Hands-on AI/ML and agentic systems sprint with nGOT Giants',
    category: 'AI/ML and Agents',
    date: 'April 2026',
    image: '/agent-right.jpeg',
    summary: 'A hands-on sprint turning AI and machine learning concepts into working APIs, retrieval systems, model workflows, and agentic applications.',
    description: 'This project collection documents a practical development sprint with nGOT Giants. The work moves from first principles to shipped systems, with an emphasis on grounding outputs, validating inputs, and building deployment-ready services.',
    highlights: ['Medical-literature RAG API grounded in retrieved guideline sources', 'QLoRA fine-tuning and inference experiments for biomedical NER', 'Telecom complaint analysis with function calling and structured output', 'Agent systems for satellite data summarisation and eCommerce assistance'],
    technologies: ['Python', 'FastAPI', 'OpenAI API', 'RAG', 'LoRA', 'MLflow', 'Pinecone', 'LlamaIndex', 'LangChain', 'Docker'],
    github: 'https://github.com/Julien-G-Man/10-Day-AI-ML-and-Agentic-Systems-Sprint',
    live: '#'
  },
  {
    slug: 'ocasia',
    diagram: {
      src: '/diagrams/ocasia.svg',
      alt: 'Ocasia system overview. A React app on Vercel talks to one Django service on Render: an SSE stream to the LangChain tutor agent, HTTPS to the Django REST API (auth, quiz, flashcards, dashboard, payments), and WebSockets to Clash, the live multiplayer quiz battles built on Django Channels. The tutor agent makes tool calls to LLM providers, OpenAI first with Claude, NVIDIA and Azure as fallbacks, and does RAG over uploaded documents with pgvector and BM25 fused by reciprocal rank fusion, using text-embedding-3-small embeddings. The REST API still calls a legacy FastAPI service for quiz generation, which is being retired. Django reads and writes PostgreSQL with pgvector, Upstash Redis for the channel layer and caching, Cloudinary for files, and Paystack for donations. Backend tests in GitHub Actions gate every Render deploy.',
      caption: 'How Ocasia is deployed and how its parts talk. Red paths come from the app; grey paths are calls Django makes.',
    },
    title: 'Ocasia',
    subtitle: 'AI-Powered Study Platform',
    blurb: 'Turns student notes into personalised quizzes, flashcards, and explanations.',
    featured: true,
    category: 'Education',
    date: 'March 2026',
    image: '/ai-tutor.jpg',
    summary: 'An AI study platform with quiz generation, spaced-repetition flashcards, a tool-calling AI tutor that answers from uploaded documents, and live multiplayer quiz battles.',
    description: 'Ocasia helps students study from their own material. It runs as one Django service on Render behind a React app on Vercel: the REST API, a LangChain tutor agent that streams answers over SSE and searches uploaded documents, and Clash, live quiz battles over WebSockets. The AI work began in a separate FastAPI service and has moved into Django, removing a network hop and a deployable; only quiz generation still goes through FastAPI. I focused on backend architecture and the AI integration while collaborating with a friend on the frontend.',
    highlights: ['Tool-calling LangChain tutor with SSE streaming and RAG over uploaded PDFs, Word documents and slides', 'Hybrid document search in PostgreSQL: pgvector HNSW and BM25, fused with reciprocal rank fusion', 'Clash: live multiplayer quiz battles on Django Channels with an Upstash Redis channel layer', 'LLM provider cascade that falls back automatically across OpenAI, Claude, NVIDIA, Azure and others', 'Spaced-repetition flashcards, topic performance tracking and Redis response caching', 'Backend tests in GitHub Actions gate every Render deploy'],
    technologies: ['Python', 'Django', 'Django REST Framework', 'LangChain', 'React', 'PostgreSQL', 'pgvector', 'RAG', 'Django Channels', 'Redis', 'OpenAI', 'Claude', 'FastAPI', 'Paystack', 'Cloudinary'],
    github: 'https://github.com/Julien-G-Man/ocasia',
    live: 'https://ocasia.vercel.app'
  },
  {
    slug: 'verimed',
    title: 'VeriMed',
    subtitle: 'AI-Powered Medicine Authenticity Risk Assessment',
    category: 'Health Tech',
    date: 'May 2026',
    image: '/drugs-on-desk.jpg',
    summary: 'A mobile-friendly medicine authenticity risk assessment tool using image analysis, OCR, barcode decoding, and reference data.',
    description: 'VeriMed combines computer vision and reference-based matching to give users a plain-language assessment of whether medicine packaging appears genuine, suspicious, or unverifiable.',
    highlights: ['Three-image verification flow', 'OCR, barcode decoding, and fuzzy matching', 'Weighted risk classification with next-step guidance', 'Persistent assistant conversations tied to verification results'],
    technologies: ['FastAPI', 'Next.js', 'OpenCV', 'EasyOCR', 'pyzbar', 'rapidfuzz', 'PostgreSQL'],
    github: 'https://github.com/Julien-G-Man/verimed',
    live: 'https://verimed-web.netlify.app'
  },
  {
    slug: 'scholaraid',
    title: 'ScholarAid',
    subtitle: 'Scholarship Management & Application Platform',
    category: 'Education',
    date: 'June 2026',
    image: '/fulbright_students.jpg',
    summary: 'A scholarship platform combining opportunity discovery, AI application guidance, and admin tools for managing scholarship data.',
    description: 'ScholarAid helps students find relevant opportunities and improve their applications while giving administrators structured workflows for collecting, cleaning, and publishing scholarship listings.',
    highlights: ['Searchable scholarship listings and deadlines', 'Claude-powered essay review', 'AI-assisted scholarship intake from URLs or raw text', 'Admin scraping, review, CSV export, and ingestion workflow'],
    technologies: ['Python', 'Django', 'Next.js', 'Claude', 'DRF', 'JWT', 'BeautifulSoup4', 'PostgreSQL'],
    github: 'https://github.com/Julien-G-Man/ScholarAid',
    live: 'https://scholar-aid.netlify.app'
  },
  {
    slug: 'customer-support-chatbot',
    title: 'MoMoChat',
    subtitle: 'MTN Mobile Money Congo - Internship Project',
    // Hidden for now: set to false (or delete the line) to show MoMoChat again.
    hidden: true,
    category: 'Fintech',
    date: 'November 2025',
    image: '/momochat_illustration.png',
    summary: 'A prototype AI-powered customer-support assistant built during my MTN Mobile Money Congo internship.',
    description: 'The assistant helps users access information about Mobile Money products and services by combining intelligent information retrieval with contextual responses across approximately 15 product and service topics.',
    highlights: ['Coverage for approximately 15 product and service topics', 'Information retrieval and contextual responses', 'Prototype focused on a practical customer-support problem', 'Cross-functional work with product, BI, and engineering teams'],
    technologies: ['AI Product Prototype', 'Information Retrieval', 'Contextual Responses'],
    github: '#',
    live: '#'
  },
  {
    slug: 'python-developer-projects',
    title: 'Python Developer Projects',
    subtitle: 'Practice Projects',
    category: 'Practice Projects',
    date: 'Ongoing since January 2025',
    image: '/python-code.jpg',
    summary: 'A growing collection of Python practice work covering fundamentals, APIs, computer vision, and machine learning.',
    description: 'This repository records the practical side of my Python learning journey, from early exercises and data structures to frameworks, APIs, and experiments that continue to evolve as I learn.',
    highlights: ['Data structures and algorithms', 'Python libraries and frameworks', 'REST and LLM APIs', 'Computer vision and machine learning experiments'],
    technologies: ['Python', 'NumPy', 'Pandas', 'OpenCV', 'FastAPI', 'Flask', 'Scikit-learn', 'OpenAI'],
    github: 'https://github.com/Julien-G-Man/python-developer',
    live: '#'
  },
  {
    slug: 'ai-ml-engineering-journey',
    title: 'AI/ML Engineering Journey',
    subtitle: 'A structured path from machine learning foundations to production AI systems',
    category: 'AI/ML and Agents',
    date: 'In progress since April 2026',
    image: '/simple_neural_net.jpg',
    summary: 'A structured, hands-on curriculum moving from machine learning foundations and neural networks to transformers, foundation models, applied AI, and ML systems.',
    description: 'This repository documents an intentional AI/ML engineering path. The work progresses from mathematics and classical machine learning through deep learning, transformers, open-source models, fine-tuning, applied AI systems, and production-oriented ML infrastructure. The learning approach is simple: understand, implement, use, then integrate.',
    highlights: ['Mathematics, classical machine learning, model evaluation, and scikit-learn', 'Neural networks, backpropagation, autograd, deep learning, and PyTorch', 'Transformers, tokenization, embeddings, attention, and foundation models', 'LoRA and QLoRA fine-tuning, quantization, and model evaluation', 'RAG, agents, tool calling, MCP, and orchestration for applied AI', 'Model serving, MLOps, deployment, monitoring, computer vision, and edge AI'],
    technologies: ['Python', 'NumPy', 'Pandas', 'scikit-learn', 'PyTorch', 'Hugging Face', 'OpenAI', 'Anthropic', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker', 'MLflow', 'DVC'],
    github: 'https://github.com/Julien-G-Man/ai-ml-engineering',
    live: '#'
  },
  {
    slug: 'multiagent-software-build-team',
    title: 'Multiagent Software Build Team',
    subtitle: 'DevTech / Automated Software Engineering',
    category: 'AI/ML and Agents',
    date: '2026',
    image: '/agent-runner.jpeg',
    summary: 'An AutoGen multi-agent software team that turns plain-English feature requests into working, tested Python code.',
    description: 'Turning a plain-English feature request into working, tested code normally needs a developer in the loop for every iteration. This project models the loop itself with agents: plan, code, run, review, repeat until the tests pass. A Planner decomposes the request, a Coder writes Python, an Executor UserProxyAgent runs code in a sandbox and reports real output, and a Reviewer critiques against the spec before signaling TERMINATE when correct.',
    highlights: ['Planner agent decomposes feature requests into implementation steps', 'Coder agent writes Python against the requested spec', 'Executor UserProxyAgent runs generated code in a sandbox and reports real output', 'Reviewer agent checks the result against the spec and controls completion', 'Implements the communicative agents for software development pattern end to end'],
    technologies: ['Python', 'AutoGen', 'pyautogen', 'OpenAI gpt-4o-mini', 'FastAPI', 'Pydantic V2', 'Poetry'],
    github: 'https://github.com/Julien-G-Man/ai-ml-engineering/tree/main/projects/multi_agent_software_build_team',
    live: '#'
  }
]

/** Old URLs that still resolve to a project. */
const projectAliases: Record<string, string> = {
  'ai-engineering-journey': 'ai-ml-engineering-journey',
  'momochat': 'customer-support-chatbot',
  'multi-agent-software-build-team': 'multiagent-software-build-team'
}

export const projects = allProjects.filter((project) => !project.hidden)

export const featuredProjects = projects.filter((project) => project.featured)

export const projectCategories = Array.from(new Set(projects.map((project) => project.category)))

export function getProject(slug: string): Project | undefined {
  const canonicalSlug = projectAliases[slug] ?? slug
  return projects.find((project) => project.slug === canonicalSlug)
}

/** Every slug that should get a page, aliases included. */
export function getAllProjectSlugs(): string[] {
  const aliases = Object.keys(projectAliases).filter((alias) => getProject(alias))
  return [...projects.map((project) => project.slug), ...aliases]
}
