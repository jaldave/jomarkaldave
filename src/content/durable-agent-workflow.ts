export const durableWorkflow = {
  slug: "durable-agent-workflow",
  name: "Durable Agent Workflow",
  kind: "Open source · AI engineering",
  summary:
    "A planner, worker and reviewer LLM pipeline on Temporal. It survives crashes, retries flaky model calls, loops until a reviewer is satisfied, and waits for a human to approve before it publishes.",
  headline:
    "Kill the worker in the middle of an LLM run and it resumes with no finished calls repeated and no money wasted.",
  repoUrl: "https://github.com/jaldave/durable-agent-workflow",
  adrUrl: "https://github.com/jaldave/durable-agent-workflow/tree/main/docs/adr",
  stack: ["TypeScript", "Temporal", "Node.js", "Vitest", "GitHub Actions", "Ollama"],

  problem:
    "Most agent demos run in one process and lose everything if it dies. Every model call costs money and takes seconds, and a human approval can take days. A crash, a deploy or a restart in the middle must not lose the run or pay for the same call twice.",

  // The pipeline, in order. Rendered as a step flow on the page.
  flow: [
    {
      name: "Plan",
      short: "Splits the task",
      text: "The planner LLM splits the task into 3 or 4 subtasks.",
      sample: ["task: Write a one-page brief on durable execution", "planner returned 3 subtasks", "recorded in the workflow history"],
    },
    {
      name: "Work",
      short: "In parallel",
      text: "One worker per subtask, all in parallel. Each call is an activity that heartbeats every 2 seconds, so a dead worker is noticed within seconds.",
      sample: ["work:0:0, work:0:1, work:0:2 started together", "each call heartbeats every 2 s", "each result is saved the moment it finishes"],
    },
    {
      name: "Review",
      short: "Scores the draft",
      text: "The reviewer LLM scores the combined draft from 0 to 10. The workflow decides acceptance (score at least 7), not the model, so a model that says \"accepted\" next to a 4 does not pass.",
      sample: ["reviewer score: 8", "workflow check: 8 >= 7, accepted", "below 7: back to Work with the feedback"],
    },
    {
      name: "Revise",
      short: "Up to 2 loops",
      text: "Below the bar, the workers run again with the feedback, up to 2 more rounds. A draft that is still not accepted goes to the human flagged as needing attention, instead of looping forever.",
      sample: ["score 5, revisions left: 2", "workers rerun with reviewer feedback", "score 8, accepted"],
    },
    {
      name: "Approve",
      short: "Human gate",
      text: "The workflow waits for a decide signal, with a timeout. The wait costs nothing while idle, can last days and survives restarts. The first signal wins, so a double click cannot flip the outcome.",
      sample: ["waiting for signal: decide", "pnpm cli approve <id> \"looks good\"", "no answer before the timeout: timed_out"],
    },
    {
      name: "Publish",
      short: "Writes the brief",
      text: "Writes the brief to output/<workflow-id>.md. The step is idempotent, because a step interrupted by a crash runs again.",
      sample: ["wrote output/brief-6b82a981.md", "same workflow id, same file", "result: published"],
    },
  ],

  // The real crash-demo run, one row per step. A = first worker (killed), B = replacement.
  crash: {
    workers: [
      { id: "A", pid: 14421, note: "killed with SIGKILL while the three workers were mid-call" },
      { id: "B", pid: 14446, note: "started fresh, picks the run up from the history" },
    ],
    steps: [
      { name: "plan", started: 1, finished: 1, ranOn: "A", state: "kept" },
      { name: "work:0:0", started: 2, finished: 1, ranOn: "A,B", state: "redone" },
      { name: "work:0:1", started: 2, finished: 1, ranOn: "A,B", state: "redone" },
      { name: "work:0:2", started: 2, finished: 1, ranOn: "A,B", state: "redone" },
      { name: "review:0", started: 1, finished: 1, ranOn: "B", state: "new" },
    ] as { name: string; started: number; finished: number; ranOn: string; state: "kept" | "redone" | "new" }[],
    result: "Steps finished before the crash that ran again: 0. Result: published, in about 25 seconds.",
  },

  decisions: [
    {
      title: "Temporal instead of a plain queue",
      text: "A queue with state in a database works, but retries, timeouts, the fan-out join, the revision loop and the approval wait all become hand-written state-machine code. In Temporal the control flow reads as a for loop and Promise.all. The cost is a server to run, and workflow code that must stay deterministic: every side effect goes in an activity.",
    },
    {
      title: "Every LLM call is an activity, with a heartbeat",
      text: "A finished activity is stored in the workflow history, so it never runs again after a crash. A call that was in flight does run again: execution is at-least-once, which is why publish is idempotent. The first version of the crash demo took about two minutes to recover, because a dead worker was only noticed when the start-to-close timeout expired. A 2 second heartbeat with an 8 second timeout cut it to seconds.",
    },
    {
      title: "Approval is a signal with a timeout, and the score is ours",
      text: "The human is the last gate, not the reviewer. The workflow computes accepted from the score itself, so the threshold is one tested constant. A status query shows the stage, subtasks and last review without touching the run.",
    },
    {
      title: "The provider is injected, so CI runs offline",
      text: "A deterministic mock is the default, so the 15 tests and CI need no model and no external server. The same pipeline also runs against any OpenAI-compatible endpoint (verified with local llama3:8b through Ollama) and the Anthropic API.",
    },
  ],

  uses: [
    {
      title: "Review with a sign-off",
      text: "Contracts, invoices or reports where an LLM drafts and checks, and a person approves before anything goes out. The approval can wait for days.",
    },
    {
      title: "Drafted replies a person approves",
      text: "Support or customer messages that a model writes and a manager releases. A crash or deploy must not lose the draft or send it twice.",
    },
    {
      title: "Long research and drafting jobs",
      text: "Multi-step pipelines where every call is paid. After a restart, only the unfinished call runs again.",
    },
  ],

  tests: [
    "Happy path, and the revision loop.",
    "A reviewer that never accepts, and a model that claims \"accepted\" with a low score.",
    "Rejection, and a second signal being ignored.",
    "The approval timeout, with the test server skipping the clock.",
    "A transient provider failure, and unparseable model output being retried, with finished steps not repeated.",
  ],

  limits: [
    "The crash demo uses a mock model with an artificial delay so the kill lands mid-call. The live llama3:8b run shows the real model path works.",
    "It runs on one machine against a local Temporal dev server. Production use would mean Temporal Cloud or a self-hosted cluster.",
    "There is no web UI and no auth. The CLI and the Temporal UI are the interface.",
    "The Anthropic adapter is unit tested with a fake client and has not been run against the live API.",
    "The quality of the briefs is whatever the model gives. This project is about the orchestration, not the writing.",
  ],
};
