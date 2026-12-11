export type ProjectCaseStudy = {
  overview?: string;
  problem: string;
  constraints: string[];
  ownership: string;
  highlights?: string[];
  outcome: string;
};

export const projectCaseStudies: Record<string, ProjectCaseStudy> = {
  savekaro: {
    overview: "SaveKaro helps shoppers in India compare offers using price history, alerts, and feedback from other shoppers.",
    problem: "Finding a deal is easy. Knowing whether it’s current or worth buying takes more context than a link alone.",
    constraints: [
      "Retail and Reddit posts arrive in different formats and can go stale.",
      "Collection and alerts need to run independently of the pages shoppers use.",
      "Votes, comments, and price updates need to stay tied to the same offer.",
    ],
    ownership: "I built the React interface, Hono API, and data model for offers and community activity. I also implemented authentication and the Redis-backed jobs that collect, classify, and monitor deals.",
    highlights: [
      "Scheduled Reddit collection and deal classification",
      "Saved offers, price alerts, and price history",
      "Voting, threaded comments, and community reputation",
    ],
    outcome: "The live catalog brings automated collection and community activity together. Shoppers can track existing deals while background jobs fetch new ones.",
  },
  "homework-ai": {
    overview: "HomeworkAI turns uploaded assignments into step-by-step explanations students can revisit.",
    problem: "A document may contain many questions, and extracting them and generating answers can take longer than a normal web request.",
    constraints: [
      "PDFs and Word files need different parsing paths.",
      "Uploads and results must stay tied to the student who owns them.",
      "File sizes and analysis requests need limits to control compute and storage costs.",
    ],
    ownership: "I implemented the authenticated upload and analysis flow, including temporary storage URLs, document parsing, BullMQ jobs, and response formatting for Gemini. I also built the progress states students see during analysis.",
    highlights: [
      "Object storage for original assignments",
      "Background analysis with saved progress",
      "Structured questions and explanations for later review",
    ],
    outcome: "Students can refresh the workspace and return to the same analysis. The saved file, extracted text, and progress show where work stopped if a stage fails.",
  },
  "directors-cut": {
    overview: "Director’s Cut is a studio for producing episodic vertical video from a shared story, cast, and visual direction.",
    problem: "A standalone generated clip can look good on its own. A series needs characters and creative choices that carry through from one episode to the next.",
    constraints: [
      "Scenes need shared cast references and visual rules.",
      "Generation and rendering can run for a long time and depend on earlier assets.",
      "Media has to remain associated with the episode and stage that produced it.",
    ],
    ownership: "I designed the show and episode model and implemented the production workflow, from the story bible and scene beats to media generation, storage, and FFmpeg rendering.",
    highlights: [
      "Story bible and cast references shared across episodes",
      "Seven production stages with explicit prerequisites",
      "Stored scene assets, dialogue, and final video assembly",
    ],
    outcome: "Creators can take a saved creative brief through an episode’s production stages. If a later render fails, they can rerun it using the media already saved for that episode.",
  },
  "veda-ai": {
    overview: "VedaAI helps teachers turn an assessment brief into a question paper they can review and export as a PDF.",
    problem: "A draft paper needs sections, instructions, and marks in a usable format. Teachers also need time to review the result before giving it to students.",
    constraints: [
      "The form must capture the requested class, subject, question types, and marks.",
      "Generation takes time, so the teacher needs a clear status.",
      "Assignments and papers must stay scoped to their owners.",
    ],
    ownership: "I built the authoring and generation flow, including the assignment API, BullMQ jobs, Gemini’s structured response format, status polling, and PDF rendering.",
    highlights: [
      "Guided exam setup with a saved assignment brief",
      "Background generation with visible job status",
      "Structured question paper for browser review and PDF export",
    ],
    outcome: "The same saved draft drives the review screen and the PDF. Teachers can return after a refresh to see progress or review the finished paper.",
  },
  noteformula: {
    overview: "NoteFormula gives students a daily study plan shaped by syllabus coverage, practice results, and topics they find difficult.",
    problem: "A fixed study schedule gets out of date as a student improves. The next recommendation needs evidence from what the student has already studied and attempted.",
    constraints: [
      "Plans need a saved record of progress across sessions.",
      "Generating materials and questions should run separately from routine study.",
      "Tests need repeatable student data and a separate database.",
    ],
    ownership: "I built the learning data model and study workflows, including daily planning, practice, mock review, and background AI generation. I also set up seeded data for integration and browser tests.",
    highlights: [
      "Adaptive planning based on coverage and performance",
      "Study materials, practice, and mock review in one workspace",
      "Question generation in batches with saved progress",
    ],
    outcome: "Students can review earlier work and see which weak topics their plan addresses. The test fixtures let developers reproduce core study journeys without using live AI quota.",
  },
  "litmus-ai": {
    overview: "Litmus AI reviews a claim or URL and saves a credibility assessment alongside the sources used to produce it.",
    problem: "A plausible explanation is hard to evaluate without sources. Gathering relevant pages also adds time and can fail independently of the model.",
    constraints: [
      "Search and page extraction depend on the quality and availability of external sources.",
      "Evidence collection needs to run outside the original browser request.",
      "Reports and analysis history need to stay attached to the signed-in user.",
    ],
    ownership: "I built the analysis flow from the Next.js workspace through Express and BullMQ, connecting Exa search, page extraction, Pinecone retrieval, Gemini, and PostgreSQL report storage.",
    highlights: [
      "Source collection before model analysis",
      "Queued reviews with progress and retry handling",
      "Saved reports with scores, explanations, and sources",
    ],
    outcome: "Users can follow a review as it runs and revisit the assessment with its supporting sources. The report gives readers the context to assess the generated conclusion.",
  },
  "one-auction": {
    overview: "1Auction lets a host run a live auction where everyone sees the same countdown, accepted bids, and item outcomes.",
    problem: "Two bidders can submit at almost the same moment. If both are judged against an old price or local clock, the room can disagree about who is winning.",
    constraints: [
      "Bid validation has to use the latest room state.",
      "The server has to control time, pauses, and item resolution.",
      "Completed auctions need a record that survives the live room.",
    ],
    ownership: "I designed the Socket.IO room events, authentication, and presence. I implemented Redis and Lua bid validation and connected the auction state to PostgreSQL records for resolved items and winners.",
    highlights: [
      "Server-owned countdown and pause controls",
      "One Redis operation checks and updates each accepted bid",
      "Saved bid and winner history for settled items",
    ],
    outcome: "Participants receive the same decision from the server even when bids arrive close together. Settled results remain available after the room closes.",
  },
  "leadly-live": {
    overview: "Leadly helps sales teams find Reddit conversations worth reviewing by collecting posts on a schedule and ranking them against a customer profile.",
    problem: "Keyword matches produce a lot of reading. A useful lead also needs relevant context and some indication that the author is looking for a solution.",
    constraints: [
      "Collection has to respect Reddit rate limits and plan quotas.",
      "Scoring needs the team’s customer profile as context.",
      "Monitor settings and lead history need to survive failed runs.",
    ],
    ownership: "My work covered monitor setup, scheduled collection, Gemini scoring, lead enrichment, and the workspace for reviewing leads. I also worked on usage limits and Dodo Payments subscription events.",
    highlights: [
      "Scheduled subreddit and keyword monitors",
      "Lead scoring based on fit and buying intent",
      "Account-level quotas and saved leads for follow-up",
    ],
    outcome: "Teams can return to a ranked list of leads after collection runs. Each monitor can keep working while its dashboard is closed.",
  },
  "yunami-bot": {
    overview: "Yunami is a multiplayer Discord story where players share a campaign and receive information specific to their roles.",
    problem: "A branching campaign needs to remember the party’s choices across sessions while keeping each role’s secrets private.",
    constraints: [
      "Shared scenes and private prompts have different audiences.",
      "Votes and minigames need clear rules for advancing the story.",
      "Party progress needs to survive bot restarts and deleted messages.",
    ],
    ownership: "I built the Discord interactions and the backend for parties, roles, and story sessions. That included lobby and ready checks, vote resolution, minigames, and the database records that track a campaign.",
    highlights: [
      "Party setup, roles, and ready checks",
      "Branching scenes driven by votes and minigame results",
      "Private prompts delivered to the assigned player",
    ],
    outcome: "The bot can pick up an existing campaign from its saved scene. Players see the shared story and receive the private information meant for their role.",
  },
  "payme-app": {
    overview: "PayMe lets freelancers create, send, and track PayPal invoices from Discord.",
    problem: "Creating a recurring invoice often means re-entering client and service details. Once it’s sent, the freelancer needs a reliable way to see whether the customer paid.",
    constraints: [
      "Amounts, currencies, and client details need validation.",
      "Invoice status has to follow verified PayPal events.",
      "Reusable templates need to pass the same checks as a new invoice.",
    ],
    ownership: "I built the Discord command flow, client and template storage, and the API calls that manage PayPal invoices. I also implemented reminders and the webhook handler that updates payment status.",
    highlights: [
      "Reusable clients and invoice templates",
      "Commands to send, remind, cancel, and check invoices",
      "Verified PayPal events and Discord payment updates",
    ],
    outcome: "Freelancers can handle recurring invoices from Discord while customers pay through PayPal. The saved invoice record can be updated after the original command finishes.",
  },
};

const fallbackCaseStudy: ProjectCaseStudy = {
  problem:
    "The project turns a multi-step workflow into a product people can complete without needing to understand the services behind it.",
  constraints: [
    "The interface must stay responsive while slower work completes.",
    "Important state must survive refreshes, retries, and new sessions.",
  ],
  ownership:
    "My work connected the user-facing workflow to the application rules, background processing, and durable data needed to support it.",
  outcome:
    "The result is a working end-to-end path with explicit boundaries between the interface, processing, and stored state.",
};

export function getProjectCaseStudy(slug: string): ProjectCaseStudy {
  return projectCaseStudies[slug] ?? fallbackCaseStudy;
}
