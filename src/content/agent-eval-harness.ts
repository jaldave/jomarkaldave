const IMG = "/projects/agent-eval-harness";

export const evalHarness = {
  slug: "agent-eval-harness",
  name: "Agent Eval Harness",
  kind: "Open source · AI engineering",
  summary:
    "A provider-agnostic harness for testing LLM prompts and agents: YAML test cases, deterministic and LLM-judge scoring, cost and latency tracking, and a CI gate that fails when quality drops.",
  repoUrl: "https://github.com/jaldave/agent-eval-harness",
  findingsUrl: "https://github.com/jaldave/agent-eval-harness/blob/main/docs/findings.md",
  stack: ["Python", "Pydantic", "pytest", "GitHub Actions", "Ollama", "Anthropic SDK"],

  problem:
    "Prompt and model changes are code changes, and they need tests. Without a measurement, a change that feels better can quietly make the system worse or more expensive. This project is the smallest machinery that answers: did this change make my system better or worse, and what did it cost?",

  // The data path, in order. Rendered as a step flow on the page.
  flow: [
    { name: "Suite (YAML)", text: "Test cases with a prompt and one or more scorers each, validated on load." },
    { name: "Runner", text: "Runs cases concurrently. A failing call is recorded per case and never aborts the run." },
    { name: "Provider", text: "Anthropic, any OpenAI-compatible endpoint (including local Ollama), or an offline mock." },
    { name: "Scorers", text: "Exact, contains and regex checks, or an LLM judge that grades against a rubric." },
    { name: "Report", text: "Pass rate, cost, and p50 and p95 latency, as JSON and markdown." },
    { name: "Regression gate", text: "Compares against a baseline and exits non-zero in CI if the pass rate drops." },
  ],

  decisions: [
    {
      title: "Provider is a protocol, not a base class",
      text: "A provider is one method, complete(prompt). Adding a vendor is one file and tests can pass any object with that method. The cost is a text-in, text-out interface, so agent and tool-use evals will need a richer result type later.",
    },
    {
      title: "The judge fails closed",
      text: "An unparseable or out-of-range judge reply scores zero, and a suite that uses a judge without configuring one is an error, never a pass. A flaky judge lowers the pass rate visibly instead of hiding failures.",
    },
    {
      title: "An offline mock provider drives the CI gate",
      text: "Live evals cost money and are non-deterministic, so they cannot gate every pull request. A deterministic mock runs the whole pipeline in CI for free and guards the tooling. A manual live job guards quality.",
    },
  ],

  results: {
    intro:
      "Two local models through Ollama, so the cost is zero. A 25-case benchmark (19 deterministic cases, 6 graded by an LLM judge), with one fixed judge for every run.",
    charts: [
      {
        src: `${IMG}/01-pass-rate.png`,
        alt: "Grouped bar chart of pass rate for llama3:8b and gemma4 on the smoke and benchmark suites.",
        title: "The benchmark does not separate these models",
        text: "Both models pass all 25 cases. On the earlier 5-case smoke run, llama3:8b missed one case because it wrapped a date in extra words and the strict regex failed. A benchmark where every model passes can guard against regressions but cannot rank models.",
      },
      {
        src: `${IMG}/02-latency.png`,
        alt: "Grouped bar chart of p50 and p95 latency for llama3:8b and gemma4.",
        title: "llama3:8b is about 2.7x faster at the slow end",
        text: "Typical answers are fast for both (0.26s and 0.36s). The tail differs: 5.14s against 13.70s at p95.",
      },
      {
        src: `${IMG}/03-latency-by-case-type.png`,
        alt: "Grouped bar chart of mean latency for short-answer and open-ended cases.",
        title: "Long outputs drive the tail",
        text: "Open-ended answers take roughly 18 times longer than short ones for both models, and they cause the slow tail above.",
      },
    ],
  },

  findings: [
    "The suite is too easy: both models score 100%, so only latency separates them.",
    "The LLM judge was lenient on a hard constraint. It passed a three-part email as having two sentences in the body. Length limits belong in a deterministic scorer.",
    "The judge model also graded its own answers, so its scores may be inflated. A second judge from a different model family is needed to rule that out.",
  ],

  next: [
    "Harder cases (multi-step reasoning, strict-format traps) until a weaker model fails some.",
    "A sentence-count scorer for length constraints.",
    "Judge calibration: hand-label about 20 outputs and report how often the judge agrees.",
  ],
};
