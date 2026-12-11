export type SystemDesignNode = {
  title: string;
  technologies: string[];
  role: "client" | "service" | "worker" | "data" | "external";
  handoff?: string;
};

export type SystemDesignNote = {
  kicker: string;
  title: string;
  description: string;
  tradeoff: string;
};

export type SystemDesignOperationalConcern = {
  kicker: "reliability" | "failure & recovery" | "security & trust";
  title: string;
  description: string;
};

export type ProjectSystemDesign = {
  summary: string;
  walkthrough: {
    "high-level": string;
    frontend: string;
    backend: string;
  };
  flow: SystemDesignNode[];
  notes: SystemDesignNote[];
  operations: SystemDesignOperationalConcern[];
};

/**
 * A deliberately small, visual summary of each project's runtime boundaries.
 * These are kept separate from the marketing copy in portfolio.ts so the
 * diagram can evolve without changing the project card or chat prompt.
 */
export const projectSystemDesign: Record<string, ProjectSystemDesign> = {
  savekaro: {
    summary: "SaveKaro brings deals, price history, and community feedback into a single catalog. The web app reads offers through the Hono API while background jobs collect and classify new links and check price alerts.",
    walkthrough: {
      "high-level": "A scheduled job collects potential deals from Reddit. Workers parse the posts, classify the offers, and update the catalog in PostgreSQL. Shoppers browse that catalog and add votes, comments, or saves to the same deal records.",
      frontend: "The React app sends search and filter requests to the API. TanStack Query manages fetched results in the browser. The API can cache public deal reads and checks the session before accepting personal or community actions such as saving or voting.",
      backend: "Hono handles browsing, account actions, and moderation. BullMQ uses Redis to queue collection and alert jobs, letting workers retry those tasks separately from web requests. PostgreSQL stores deal records, price observations, and community activity, while Redis also handles caching and rate limits.",
    },
    flow: [
      {
        title: "React web app",
        technologies: ["React", "TanStack Query"],
        role: "client",
        handoff: "HTTPS",
      },
      {
        title: "Hono service",
        technologies: ["Bun", "Hono"],
        role: "service",
        handoff: "queue work",
      },
      {
        title: "Deal and alert workers",
        technologies: ["Redis", "BullMQ"],
        role: "worker",
        handoff: "save deals",
      },
      {
        title: "PostgreSQL",
        technologies: ["PostgreSQL", "Prisma"],
        role: "data",
      },
    ],
    notes: [
      {
        kicker: "async path",
        title: "Queue deal collection",
        description: "Reddit collection and alert checks can retry independently of browsing.",
        tradeoff: "Workers and schedules need monitoring. New offers appear once the next collection run processes them.",
      },
      {
        kicker: "consistency",
        title: "Use one record per deal",
        description: "Votes, comments, saves, and price history refer to the same deal.",
        tradeoff: "Features share the same deal schema, so migrations must account for how each feature uses it.",
      },
    ],
    operations: [
      {
        kicker: "reliability",
        title: "Cache public deal reads",
        description: "Cache headers and Redis reduce repeat database reads for public deals. Health checks and request IDs help diagnose problems with the API.",
      },
      {
        kicker: "failure & recovery",
        title: "Retry failed background work",
        description: "Collection, classification, and notifications run as queued jobs. If a source or model call fails, the affected job can retry while existing deals and community activity remain in PostgreSQL.",
      },
      {
        kicker: "security & trust",
        title: "Validate actions at the API",
        description: "The API validates submissions and uses access and refresh tokens for signed-in actions. Rate limits and moderation checks apply where those actions need additional controls.",
      },
    ],
  },
  "homework-ai": {
    summary: "HomeworkAI turns uploaded assignments into structured, step-by-step explanations. File storage and saved progress let students return to an analysis after a refresh while the server handles parsing and model work.",
    walkthrough: {
      "high-level": "A student uploads a PDF or DOCX file. The server records the document and extracts its contents. A BullMQ worker uses those contents to prepare a Gemini analysis, then saves the questions and explanations for the workspace to display.",
      frontend: "The React workspace uses a temporary upload URL to send a file to object storage, then asks Express to confirm the upload. It requests the analysis by ID and displays the saved status while the work runs. The same ID lets the student reopen the result later.",
      backend: "Object storage holds the original file. PostgreSQL tracks uploads, extracted text, and analysis results. Before calling Gemini, the worker claims the analysis by changing its status from queued or failed to running. That check helps avoid paying for the same analysis when a retry overlaps another run.",
    },
    flow: [
      {
        title: "React workspace",
        technologies: ["React", "Vite"],
        role: "client",
        handoff: "upload",
      },
      {
        title: "Express API",
        technologies: ["Express", "Zod"],
        role: "service",
        handoff: "queue",
      },
      {
        title: "Document analysis",
        technologies: ["BullMQ", "Gemini"],
        role: "worker",
        handoff: "save answers",
      },
      {
        title: "Files and analysis",
        technologies: ["Object storage", "PostgreSQL"],
        role: "data",
      },
    ],
    notes: [
      {
        kicker: "reliability",
        title: "Queue long analyses",
        description: "The API can acknowledge the analysis while a worker processes it.",
        tradeoff: "The queue needs its own service and progress UI. Students can leave the page while a long analysis runs.",
      },
      {
        kicker: "feedback loop",
        title: "Save progress between stages",
        description: "Saved parse results and analysis status let the workspace resume after a refresh.",
        tradeoff: "Each stage adds database writes and progress states that the API and worker need to keep in sync.",
      },
    ],
    operations: [
      {
        kicker: "reliability",
        title: "Keep the original file",
        description: "The document is stored before analysis begins. The API and worker use saved parse results and status records to see what has completed.",
      },
      {
        kicker: "failure & recovery",
        title: "Show failures and progress clearly",
        description: "Saved job status lets the workspace distinguish an analysis that is still running from one that failed. BullMQ can retry eligible failures.",
      },
      {
        kicker: "security & trust",
        title: "Scope uploads to their owner",
        description: "Signed upload URLs and ownership checks scope documents to the student’s account. The server checks upload size, and Redis-backed limits bound how often expensive actions can run.",
      },
    ],
  },
  "directors-cut": {
    summary: "Director’s Cut uses a shared story bible, cast, and visual direction to guide a series across episodes. It breaks production into seven stages so each generation step can use the creative decisions and media produced earlier.",
    walkthrough: {
      "high-level": "A creator sets up a show and defines its cast, story beats, and visual rules. The studio uses those inputs to generate character references, direct episodes, and produce scene images, slides, and dialogue. FFmpeg assembles the finished footage and audio into the final video.",
      frontend: "The Next.js studio shows the show’s current production stage and the actions available to the creator. When someone starts a stage, the production API checks the saved show or episode state. The studio can display job status and completed media as each stage finishes.",
      backend: "Generation jobs track the stage and the show or episode it belongs to. Stages read the inputs and outputs they depend on, with PostgreSQL holding the production records and object storage holding media files. A failed render can be rerun using the assets already generated for that episode.",
    },
    flow: [
      {
        title: "Show editor",
        technologies: ["Next.js", "TypeScript"],
        role: "client",
        handoff: "start stage",
      },
      {
        title: "Production API",
        technologies: ["Bun", "Express"],
        role: "service",
        handoff: "jobs",
      },
      {
        title: "Generation workers",
        technologies: ["Gemini", "FFmpeg"],
        role: "worker",
        handoff: "artifacts",
      },
      {
        title: "Show records and media",
        technologies: ["PostgreSQL", "Object storage"],
        role: "data",
      },
    ],
    notes: [
      {
        kicker: "continuity",
        title: "Reuse the story bible",
        description: "Scene generation reads the saved cast and visual rules for the show.",
        tradeoff: "Shared rules constrain what each generation can vary, helping preserve the show’s identity across episodes.",
      },
      {
        kicker: "recovery",
        title: "Save each stage’s output",
        description: "A render can be rerun using the media already generated for the episode.",
        tradeoff: "Intermediate media needs storage and bookkeeping. Reusing it saves generation time and costs when a later stage fails.",
      },
    ],
    operations: [
      {
        kicker: "reliability",
        title: "Check prerequisites before a stage runs",
        description: "The studio uses completed stages and available assets to determine what can run next. A later render needs the media its earlier stages produced.",
      },
      {
        kicker: "failure & recovery",
        title: "Keep work from completed stages",
        description: "Job records show where production stopped. The creator can rerun the failed stage with the inputs and assets that are already saved.",
      },
      {
        kicker: "security & trust",
        title: "Keep jobs tied to their production",
        description: "The API checks each action against the show’s current state. Generation records tie the output to the relevant show or episode.",
      },
    ],
  },
  "veda-ai": {
    summary: "VedaAI turns a teacher’s assessment brief into a reviewable question paper. It saves the brief, runs generation in the background, and stores the paper in a format the browser and PDF exporter can both use.",
    walkthrough: {
      "high-level": "A teacher chooses the subject, class, marks, and question types. Express saves the assignment and queues generation. A worker asks Gemini for a paper in a defined format, then saves the resulting instructions, sections, and questions for review and export.",
      frontend: "The teacher’s form submits the brief to the assignment API. After submission, the page polls for status, meaning it makes short requests until the job completes or fails. The saved assignment also gives the teacher a place to return to after refreshing the page.",
      backend: "BullMQ and Redis coordinate generation. The worker reads the saved brief, requests JSON using Gemini’s response schema, and writes the paper to PostgreSQL. The browser and PDF export use the saved sections and marks directly.",
    },
    flow: [
      {
        title: "Teacher form",
        technologies: ["Next.js", "TypeScript"],
        role: "client",
        handoff: "submit brief",
      },
      {
        title: "Assignment service",
        technologies: ["Express", "PostgreSQL"],
        role: "service",
        handoff: "queue",
      },
      {
        title: "Paper generation",
        technologies: ["BullMQ", "Gemini"],
        role: "worker",
        handoff: "save paper",
      },
      {
        title: "Saved question paper",
        technologies: ["PostgreSQL", "PDF export"],
        role: "data",
      },
    ],
    notes: [
      {
        kicker: "job state",
        title: "Poll for job status",
        description: "The browser checks saved status until the paper is ready or the job fails.",
        tradeoff: "Polling adds small repeated requests. It is straightforward to resume after a refresh for an occasional task like generating a paper.",
      },
      {
        kicker: "output format",
        title: "Define the paper format up front",
        description: "A response schema tells Gemini which sections, questions, and mark fields to return.",
        tradeoff: "A consistent format makes the paper easier to render and export. Teachers still review the content, marks, and difficulty before using it.",
      },
    ],
    operations: [
      {
        kicker: "reliability",
        title: "Save the brief and paper separately",
        description: "The assignment exists before generation begins. The worker saves the structured paper and then records that generation completed.",
      },
      {
        kicker: "failure & recovery",
        title: "Reuse the brief after failure",
        description: "If generation fails, the saved brief still contains the teacher’s requested exam structure. A retry can use the same assignment inputs.",
      },
      {
        kicker: "security & trust",
        title: "Check who owns the assignment",
        description: "HTTP-only cookies carry the session. The API checks that the signed-in teacher owns the assignment before returning it or accepting changes.",
      },
    ],
  },
  noteformula: {
    summary: "NoteFormula uses syllabus coverage, recent attempts, and weak topics to guide a student’s next study session. The app records practice and mock results, then uses that history to shape revision and planning.",
    walkthrough: {
      "high-level": "A student revises material, answers practice questions, or completes a mock assessment. Saved results help determine which topics need attention and feed the next plan. Separate workflows can generate material and questions for the study workspace.",
      frontend: "The Next.js workspace brings together the daily plan, practice, and results. Server actions use the signed-in student’s study history to load recommendations and record progress. The student can review earlier attempts and see which weak areas a plan addresses.",
      backend: "PostgreSQL stores learning history and job results through Prisma. Question generation runs in batches. On resume, the workflow counts questions already saved for the job before requesting the next batch, reducing duplicate work and keeping partial progress useful.",
    },
    flow: [
      {
        title: "Study workspace",
        technologies: ["Next.js", "TypeScript"],
        role: "client",
        handoff: "study actions",
      },
      {
        title: "Learning actions",
        technologies: ["Next.js", "Prisma"],
        role: "service",
        handoff: "start workflow",
      },
      {
        title: "Generation workflows",
        technologies: ["Bun", "Gemini"],
        role: "worker",
        handoff: "save results",
      },
      {
        title: "Progress records",
        technologies: ["PostgreSQL", "Prisma"],
        role: "data",
      },
    ],
    notes: [
      {
        kicker: "adaptation",
        title: "Plan from saved attempts",
        description: "Syllabus coverage and recent attempts help identify what to study next.",
        tradeoff: "Recommendations depend on the history available. New students start with less evidence about which topics need attention.",
      },
      {
        kicker: "testing",
        title: "Test with repeatable study data",
        description: "Seeded practice records make plans and review screens repeatable in tests.",
        tradeoff: "Test data needs upkeep as the schema changes. Live model quality requires separate evaluation.",
      },
    ],
    operations: [
      {
        kicker: "reliability",
        title: "Base plans on saved progress",
        description: "Attempts and syllabus coverage stay available across sessions, giving recommendations the same learning record that students use to review their work.",
      },
      {
        kicker: "failure & recovery",
        title: "Resume from stored batches",
        description: "A resumed question-generation workflow counts completed questions before continuing. Saved study records remain available while generation runs separately.",
      },
      {
        kicker: "security & trust",
        title: "Use the signed-in student’s history",
        description: "Better Auth supplies the session, and server-side actions scope progress updates to that account. Integration tests use a separate database from live student records.",
      },
    ],
  },
  "litmus-ai": {
    summary: "Litmus AI reviews a claim or URL against supporting sources. Search and page extraction gather context for Gemini, and the saved report includes the model’s assessment and sources so a reader can review both.",
    walkthrough: {
      "high-level": "A user submits a claim or link. The API queues an analysis, then the worker gathers relevant material through search, page extraction, and vector retrieval. Gemini uses that material to produce an assessment, which is stored with its supporting context.",
      frontend: "The Next.js workspace submits the analysis through an Express API tied to the user’s Clerk session. The UI can show job progress and return to finished reviews in the account history. A report presents the sources alongside the generated score and explanation.",
      backend: "BullMQ runs the analysis outside the original request and can retry a failed job with a delay. Exa supplies search results, and Pinecone helps retrieve relevant context for Gemini. PostgreSQL stores the completed report, while Redis holds the queue state used to track the run.",
    },
    flow: [
      {
        title: "Analysis workspace",
        technologies: ["Next.js", "Clerk"],
        role: "client",
        handoff: "submit claim",
      },
      {
        title: "Express API",
        technologies: ["Express", "BullMQ"],
        role: "service",
        handoff: "queue analysis",
      },
      {
        title: "Evidence and analysis",
        technologies: ["Exa", "Pinecone", "Gemini"],
        role: "external",
        handoff: "save report",
      },
      {
        title: "Saved reports",
        technologies: ["PostgreSQL", "Prisma"],
        role: "data",
      },
    ],
    notes: [
      {
        kicker: "grounding",
        title: "Retrieve sources before scoring",
        description: "Gemini receives external context before producing its assessment.",
        tradeoff: "Search and page extraction add latency. Report quality depends in part on which sources the system can retrieve.",
      },
      {
        kicker: "operations",
        title: "Track analysis as a job",
        description: "A queued analysis can outlast the request that started it.",
        tradeoff: "The service must track queue and report state separately so the UI can distinguish a pending job from a finished report.",
      },
    ],
    operations: [
      {
        kicker: "reliability",
        title: "Monitor the analysis queue",
        description: "The queue tracks waiting, running, and failed work. This gives the service a way to spot a backlog while an analysis gathers sources or waits for the model.",
      },
      {
        kicker: "failure & recovery",
        title: "Retry failed analyses with a delay",
        description: "BullMQ can retry failed runs with backoff between attempts. Queue status gives the UI a way to report a failed run if those attempts are exhausted.",
      },
      {
        kicker: "security & trust",
        title: "Keep the evidence available for review",
        description: "Clerk scopes analysis history to its owner. Saved sources give readers a way to check the generated assessment against the material used to produce it.",
      },
    ],
  },
  "one-auction": {
    summary: "1Auction gives everyone in a room a shared view of the countdown and highest bid. The Socket.IO server decides which bids count, Redis holds live state, and PostgreSQL records the settled auction results.",
    walkthrough: {
      "high-level": "A host opens an item for bidding. Participants send bids through Socket.IO, and the server validates each bid against the current auction state before broadcasting it to the room. When the item closes, the winning bid and outcome are recorded in PostgreSQL.",
      frontend: "Bidders and the host join through an authenticated socket connection. The browser displays bid and clock updates from the server. When a bidder submits an offer, the UI waits for the server’s decision so everyone sees the same accepted bid, even when offers arrive close together.",
      backend: "A Lua script checks the current price, bid increment, bidder’s remaining budget, and server deadline in one Redis operation. Competing bids cannot both pass against the same stale price. Settlement then writes the final bid and winner to PostgreSQL for later review.",
    },
    flow: [
      {
        title: "Next.js clients",
        technologies: ["Next.js", "Socket.IO"],
        role: "client",
        handoff: "socket events",
      },
      {
        title: "Socket server",
        technologies: ["Express", "JWT"],
        role: "service",
        handoff: "check bid",
      },
      {
        title: "Redis auction state",
        technologies: ["Redis", "Lua"],
        role: "worker",
        handoff: "record outcome",
      },
      {
        title: "PostgreSQL results",
        technologies: ["PostgreSQL", "Prisma"],
        role: "data",
      },
    ],
    notes: [
      {
        kicker: "fairness",
        title: "Make the server decide bids",
        description: "The socket server applies the same clock and bid rules to everyone in the room.",
        tradeoff: "Every bid needs a round trip to the server. The delay is the cost of getting a shared decision under concurrent bidding.",
      },
      {
        kicker: "settlement",
        title: "Separate live bids from results",
        description: "Redis serves the open room. PostgreSQL keeps the settled auction history.",
        tradeoff: "Bid updates can stay fast, and the service needs a separate settlement write to preserve the final outcome.",
      },
    ],
    operations: [
      {
        kicker: "reliability",
        title: "Check and accept a bid together",
        description: "Redis runs the Lua bid check and state update as one operation. This keeps two simultaneous bids from being accepted using the same prior price.",
      },
      {
        kicker: "failure & recovery",
        title: "Keep settled outcomes after the room closes",
        description: "Once an item is settled, its outcome remains in PostgreSQL after the live state expires. Active rooms still depend on their current Redis state.",
      },
      {
        kicker: "security & trust",
        title: "Authenticate room events",
        description: "The socket handshake establishes the participant’s identity. The server controls the clock, paused state, and item resolution for the room.",
      },
    ],
  },
  "leadly-live": {
    summary: "Leadly monitors Reddit for conversations that fit a team’s sales criteria. Scheduled jobs collect matching posts, Gemini assesses relevance and buying intent, and qualified leads are saved for review in the dashboard.",
    walkthrough: {
      "high-level": "A team configures monitors with keywords, subreddits, and an ideal customer profile. Scheduled workers collect matching posts within each monitor’s limits. Leadly scores the posts and saves promising conversations for the team to review and follow up on.",
      frontend: "The dashboard sends monitor settings to the Express API, where account and plan limits apply. Teams return to the workspace to review ranked leads and outreach context. Collection follows the monitor schedule, so it can run while the dashboard is closed.",
      backend: "BullMQ and Redis run scheduled collection in the background. The collector uses a cursor to track where it left off on Reddit. Gemini evaluates posts against the saved customer profile, and PostgreSQL stores the lead records and scores.",
    },
    flow: [
      {
        title: "Leadly dashboard",
        technologies: ["Next.js", "TypeScript"],
        role: "client",
        handoff: "save monitor",
      },
      {
        title: "API and scheduler",
        technologies: ["Express", "BullMQ"],
        role: "service",
        handoff: "queue collection",
      },
      {
        title: "Reddit + Gemini",
        technologies: ["Redis", "Gemini"],
        role: "external",
        handoff: "save leads",
      },
      {
        title: "Lead records",
        technologies: ["PostgreSQL", "Prisma"],
        role: "data",
      },
    ],
    notes: [
      {
        kicker: "signal",
        title: "Score against a customer profile",
        description: "Leadly ranks posts by fit and intent before presenting them in the workspace.",
        tradeoff: "A stricter threshold reduces the number of posts a team reviews and can miss borderline leads.",
      },
      {
        kicker: "limits",
        title: "Limit each collection run",
        description: "Rate limits and plan quotas bound how much work a monitor can start.",
        tradeoff: "A monitor may take multiple runs to cover a busy feed. Usage stays within the configured collection budget.",
      },
    ],
    operations: [
      {
        kicker: "reliability",
        title: "Track where collection left off",
        description: "Collection windows and usage caps keep a run finite. A cursor marks progress through the feed so the next run can start from the last post it saw.",
      },
      {
        kicker: "failure & recovery",
        title: "Keep monitor settings through failures",
        description: "A Reddit or Gemini failure affects that run. Monitor settings and customer profiles are saved separately and can be used on a later run.",
      },
      {
        kicker: "security & trust",
        title: "Apply account and plan limits",
        description: "Monitors belong to an account. Subscription changes from Dodo Payments inform plan limits, which the API uses when scheduling work.",
      },
    ],
  },
  "yunami-bot": {
    summary: "Yunami runs a multiplayer story inside Discord. The bot delivers shared scenes and private role prompts, while a server-side story engine records choices and determines which scene the party sees next.",
    walkthrough: {
      "high-level": "Players join a party, receive roles, and respond to story prompts in Discord. The story engine evaluates their choices or minigame outcomes against the current scene and saves the resulting branch. The bot then presents the next scene to the party.",
      frontend: "Slash commands and Discord interactions are the player interface. The bot translates them into API actions such as joining a lobby or casting a vote. It posts shared events in the group and routes private prompts to the Discord identity assigned to the relevant role.",
      backend: "Express handles party and session actions, while the story engine applies the scene’s rules, including how to count votes and resolve ties. PostgreSQL stores roles, choices, and the current scene. The bot can read that state to pick up an existing session after a restart.",
    },
    flow: [
      {
        title: "Discord players",
        technologies: ["Discord.js", "TypeScript"],
        role: "client",
        handoff: "interactions",
      },
      {
        title: "Bot and API",
        technologies: ["Bun", "Express"],
        role: "service",
        handoff: "resolve choice",
      },
      {
        title: "Story engine",
        technologies: ["TypeScript", "Prisma"],
        role: "worker",
        handoff: "save scene",
      },
      {
        title: "PostgreSQL",
        technologies: ["PostgreSQL", "Prisma"],
        role: "data",
      },
    ],
    notes: [
      {
        kicker: "privacy",
        title: "Send private prompts by role",
        description: "Each player sees the shared scene and any information meant for their role.",
        tradeoff: "The bot has to check who should receive each prompt. That extra routing preserves the game’s hidden information.",
      },
      {
        kicker: "state",
        title: "Store the story outside Discord",
        description: "The bot renders the current scene from a saved session.",
        tradeoff: "Managing sessions in a database takes extra work. The party can recover its progress after a bot restart or a deleted message.",
      },
    ],
    operations: [
      {
        kicker: "reliability",
        title: "Resolve choices against the current scene",
        description: "The engine uses the saved party, player roles, and scene rules when resolving votes or minigame outcomes. The result advances the same session for the whole party.",
      },
      {
        kicker: "failure & recovery",
        title: "Resume from the saved scene",
        description: "Saved party progress gives the bot its starting point after a restart. It can look up the current scene without replaying earlier choices.",
      },
      {
        kicker: "security & trust",
        title: "Match secrets to assigned players",
        description: "The bot routes a secret prompt to the Discord identity assigned to that role. Shared scene updates go to the party.",
      },
    ],
  },
  "payme-app": {
    summary: "PayMe lets freelancers create and track PayPal invoices from Discord. It keeps client details and reusable templates in a local database and updates each invoice when PayPal sends a verified status event.",
    walkthrough: {
      "high-level": "A freelancer selects a client or template and enters the line items in Discord. The service validates the details and creates the invoice through PayPal. It stores the provider’s invoice ID so later commands and notifications refer to the same invoice.",
      frontend: "Discord slash commands are the main interface for creating, sending, and checking invoices. The bot passes inputs to the API and returns the result to Discord. Clients pay through PayPal, and status updates can appear back in Discord after PayPal reports the event.",
      backend: "Express validates currencies, amounts, and account ownership before calling PayPal. It verifies incoming webhooks, which are event notifications sent by PayPal, and matches paid or cancelled events to the saved invoice ID. PostgreSQL keeps the invoice history, templates, and client records available for later use.",
    },
    flow: [
      {
        title: "Discord commands",
        technologies: ["Discord.js", "TypeScript"],
        role: "client",
        handoff: "invoice request",
      },
      {
        title: "Bot and API",
        technologies: ["Bun", "Express"],
        role: "service",
        handoff: "create invoice",
      },
      {
        title: "PayPal and webhooks",
        technologies: ["PayPal API", "Webhooks"],
        role: "external",
        handoff: "update status",
      },
      {
        title: "Invoice records",
        technologies: ["PostgreSQL", "Prisma"],
        role: "data",
      },
    ],
    notes: [
      {
        kicker: "trust",
        title: "Use PayPal’s payment status",
        description: "PayPal events supply the paid or cancelled status for an invoice.",
        tradeoff: "The local status can lag behind checkout while PayPal delivers the webhook.",
      },
      {
        kicker: "reuse",
        title: "Reuse clients and templates",
        description: "Saved clients and line items reduce repeat entry for regular work.",
        tradeoff: "The API still has to validate amounts, currencies, and client details when a template is used.",
      },
    ],
    operations: [
      {
        kicker: "reliability",
        title: "Link local invoices to provider IDs",
        description: "The database keeps the PayPal invoice ID alongside the local record. Commands, reminders, and status updates can all refer to the same invoice.",
      },
      {
        kicker: "failure & recovery",
        title: "Process updates separately from Discord",
        description: "The webhook can update a saved invoice after the original command has finished. Discord notifications are a separate step and can arrive later.",
      },
      {
        kicker: "security & trust",
        title: "Verify events before changing payment status",
        description: "The API checks webhook signatures with PayPal and looks up the matching invoice before changing its status. Command validation and account checks apply to invoice actions.",
      },
    ],
  },
};

const fallbackSystemDesign: ProjectSystemDesign = {
  summary: "The diagram shows a general application structure for this project.",
  walkthrough: {
    "high-level": "A typical request starts in the interface and moves through the application’s rules before returning a result.",
    frontend: "The interface sends user actions to the application and presents the response. Some actions may show a progress state while work continues.",
    backend: "The application can run slower steps separately and save results that need to survive a refresh or a new session.",
  },
  flow: [
    {
      title: "Product interface",
      technologies: ["TypeScript"],
      role: "client",
      handoff: "request",
    },
    {
      title: "Application boundary",
      technologies: ["API"],
      role: "service",
      handoff: "work",
    },
    {
      title: "Background work",
      technologies: ["Queue"],
      role: "worker",
      handoff: "persist",
    },
    {
      title: "Durable state",
      technologies: ["Database"],
      role: "data",
    },
  ],
  notes: [
    {
      kicker: "boundary",
      title: "Responsibilities stay explicit",
      description: "Each stage has one job, which makes the path easier to inspect and recover.",
      tradeoff: "Separate stages add handoffs, but make failures and ownership clearer than one process doing every job.",
    },
    {
      kicker: "state",
      title: "The result is durable",
      description: "The UI reads a stored outcome rather than relying on an in-flight request.",
      tradeoff: "Persisting the result adds storage and synchronization work, but lets the product survive refreshes and retries.",
    },
  ],
  operations: [
    {
      kicker: "reliability",
      title: "Each boundary has one responsibility",
      description: "The interface, service, background work, and database can be inspected and recovered independently.",
    },
    {
      kicker: "failure & recovery",
      title: "Durable state provides a restart point",
      description: "A failed request or worker can resume from saved progress instead of depending on browser memory.",
    },
    {
      kicker: "security & trust",
      title: "Validation protects important state",
      description: "The application boundary checks identity and input before any durable record changes.",
    },
  ],
};

export function getProjectSystemDesign(slug: string): ProjectSystemDesign {
  return projectSystemDesign[slug] ?? fallbackSystemDesign;
}
