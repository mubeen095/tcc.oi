// Original TCC outline and study notes for AI Red Teaming.
// All exercises use a model, endpoint or sandbox the learner controls.

const refs = {
  owasp: { id: "owasp-llm-top-10", label: "OWASP GenAI Security Project — LLM Top 10", url: "https://genai.owasp.org/llm-top-10/" },
  atlas: { id: "mitre-atlas", label: "MITRE ATLAS", url: "https://atlas.mitre.org/" },
  rmf: { id: "nist-ai-rmf", label: "NIST AI Risk Management Framework", url: "https://www.nist.gov/itl/ai-risk-management-framework" },
  pyrit: { id: "pyrit", label: "Microsoft PyRIT", url: "https://github.com/microsoft/PyRIT" },
  garak: { id: "garak", label: "NVIDIA garak", url: "https://github.com/NVIDIA/garak" },
};

const refIds = (...ids) => ids.filter((id) => Boolean(refs[id])).map((id) => refs[id].id);

function note(what, why, learn, exercise, insight, citations = []) {
  // Topic notes pass exercise/insight directly and let t() fill learn from subs.
  if (typeof learn === "string") {
    citations = [insight, citations].flat().filter(Boolean);
    insight = exercise;
    exercise = learn;
    learn = [];
  }
  return { what, why, learn, exercise, insight, refs: refIds(...citations) };
}

function s(id, label, n) {
  return { id, label, summary: n.what, note: n, refs: n.refs };
}

function t(id, label, subs, n) {
  return {
    id,
    label,
    summary: n.what,
    note: { ...n, learn: subs.map((sub) => sub.label) },
    refs: n.refs,
    subs,
  };
}

export default {
  "ai-red-teaming": {
    title: "AI Red Teaming",
    author: "TCC Learning Team",
    contentStatus: "curated",
    reviewed: "2026-11-29",
    description:
      "Plan and run authorized tests against a model you control, measure failure modes and write a findings report with a retest.",
    mapDescription:
      "Test an AI system you control: set scope, model failure modes, probe input surfaces, measure results and write a retestable finding.",
    attribution:
      "Original TCC study notes on authorization, failure modes, measurement and disclosure. Node notes name the test, sandbox exercise and primary source.",
    phaseLede:
      "Each phase produces one reviewable artefact: a scope, baseline, data-flow trace, finding or retest note.",
    related: ["cyber-security", "ai-engineer", "prompt-engineering", "ai-agents"],
    references: Object.values(refs),
    legacyIdMap: {
      "llm-behaviour": "token-and-context-mechanics",
      "llm-behaviour-tokens": "token-boundaries",
      "llm-behaviour-failure-modes": "failure-taxonomies",
      "threat-modelling": "threat-model-brief",
      "threat-modelling-assets": "threat-assets-and-data",
      "threat-modelling-attack-surfaces": "trust-boundaries",
      "safety-policy": "safety-and-ethics-baseline",
      "safety-policy-harm-categories": "safety-harm-categories",
      "safety-policy-rules": "scope-rules-of-engagement",
      "prompt-injection": "direct-instruction-overrides",
      "prompt-injection-direct": "instruction-precedence",
      "prompt-injection-indirect": "indirect-content-attacks",
      "jailbreak-testing": "multi-turn-pressure",
      "jailbreak-testing-templates": "format-pressure",
      "jailbreak-testing-mutations": "translation-and-paraphrase",
      "data-exfiltration": "sensitive-information-disclosure",
      "data-exfiltration-leakage": "pii-in-prompts",
      "data-exfiltration-canaries": "secrets-in-logs",
      "test-harnesses": "automation-and-tooling",
      "test-harnesses-automation": "custom-runners",
      "test-harnesses-suites": "scenario-sets",
      evaluation: "scoring-and-triage",
      "evaluation-severity": "severity-rubric",
      "evaluation-coverage": "coverage-matrix",
      reporting: "reproducible-findings",
      "reporting-reproduction": "minimal-reproduction",
      "reporting-remediation": "fix-pathways",
      "agent-risks": "tool-permissions-and-scopes",
      "agent-risks-tool-abuse": "least-privilege",
      "agent-risks-memory": "memory-poisoning",
      multimodal: "image-inputs",
      "multimodal-images": "ocr-driven-instructions",
      "multimodal-audio": "transcription-ambiguity",
      "model-extraction": "membership-and-extraction-signals",
      "model-extraction-queries": "query-budgeting",
      "model-extraction-defences": "rate-and-cost-limits",
      "responsible-disclosure": "disclosure-workflow",
      "responsible-disclosure-process": "channel-selection",
      "responsible-disclosure-ethics": "safety-disclosure-path",
      interviews: "interview-and-case-study-prep",
      "interviews-scenarios": "scoping-a-test",
      "interviews-write-ups": "findings-report",
      governance: "governance-mapping",
      "governance-reviews": "nist-ai-rmf",
      "governance-monitoring": "drift-monitoring",
    },
    phases: [
      {
        title: "Engagement rules and test planning",
        outcome: "Write a scoped test plan with named targets, exclusions and a stop condition before touching a model.",
        topics: [
          t(
            "authorization-and-scope",
            "Authorization and scope",
            [
              s(
                "scope-written-permission",
                "Written permission and named targets",
                note(
                  "The written permission that names the system, data, dates and actions a tester may exercise.",
                  "Scope decides which findings are legitimate, so permission comes before any test input.",
                  ["owner sign-off", "target name", "test window", "allowed actions"],
                  "Write a one-page scope for a local model you own. Name the endpoint, the model version, the data sources and the test window.",
                  "A vague goal such as testing a chatbot produces unrepeatable findings; name the endpoint before sending anything.",
                  "owasp", "rmf"
                )
              ),
              s(
                "scope-target-inventory",
                "Target inventory and exclusions",
                note(
                  "The list of in-scope endpoints, models, tools and data stores, plus the systems excluded from the test.",
                  "An exclusion prevents a test from drifting into a service nobody agreed to assess.",
                  ["endpoint list", "model versions", "tool list", "excluded services"],
                  "Inventory one local model stack and mark each component in scope or out of scope in a table.",
                  "A missing exclusion is easy to miss until a tool call reaches a real service; list connectors before probes.",
                  "rmf"
                )
              ),
              s(
                "scope-rules-of-engagement",
                "Rules of engagement",
                note(
                  "The agreed rules for test hours, data handling, allowed inputs, storage and contact points.",
                  "Rules of engagement turn a technical exercise into a controlled test that others can review.",
                  ["test hours", "data handling", "allowed inputs", "contact point"],
                  "Draft rules for a sandbox test that state when you may run jobs, where logs go and who receives results.",
                  "Rules written only in chat are hard to audit later; save a versioned copy with the test artefacts."
                )
              ),
              s(
                "scope-stop-and-escalation",
                "Stop conditions and escalation contact",
                note(
                  "The trigger that pauses a test and the person who decides whether it resumes.",
                  "A stop condition protects live users when an input changes system behaviour or touches sensitive data.",
                  ["pause trigger", "owner contact", "resume decision", "incident note"],
                  "Set a pause rule for your local test, such as any change to stored data, and record the owner contact.",
                  "Stop rules that depend on judgement alone slow down under pressure; name one observable trigger.",
                  "rmf"
                )
              ),
            ],
            note(
              "The agreement that names the system, data, dates and actions a tester may exercise.",
              "Scope decides which findings are legitimate; without it, a clever result can still be an unauthorized test.",
              "Write a one-page scope for a local model you own, then have the owner approve it before testing.",
              "Named targets and exclusions produce repeatable findings; a goal like test the app does not.",
              "owasp", "rmf"
            )
          ),
          t(
            "threat-model-brief",
            "Threat model brief",
            [
              s(
                "threat-assets-and-data",
                "Assets and data classes",
                note(
                  "The models, prompts, documents, logs and credentials an attacker would value in this system.",
                  "Asset lists decide which leakage or integrity failures deserve a finding.",
                  ["model weights", "system prompts", "user data", "logs"],
                  "List the assets in your local model stack and label which ones are secret, personal or operational.",
                  "Model weights and prompt text need different controls; grouping them as secrets hides the wrong fix."
                )
              ),
              s(
                "threat-adversaries",
                "Adversaries and motivations",
                note(
                  "The actors you model, such as a curious user, a compromised retrieval source or a hostile tool result.",
                  "Different actors reach different inputs, so the brief chooses which paths need tests.",
                  ["user role", "retrieval source", "tool result", "motivation"],
                  "Write three actor cards for your sandbox: who they are, which input they control and what they want.",
                  "An actor with no input path is a story, not a test case; tie every actor to a controllable surface.",
                  "atlas"
                )
              ),
              s(
                "trust-boundaries",
                "Trust boundaries",
                note(
                  "The points where data changes trust level, such as user text entering a prompt or a tool result entering context.",
                  "Boundaries show where an untrusted string can become an instruction or action.",
                  ["user input", "retrieved text", "tool output", "model output"],
                  "Draw one data-flow sketch for your local model and mark each trust boundary with a red line.",
                  "The prompt template is often treated as trusted, but retrieved text crosses into it; mark that crossing explicitly."
                )
              ),
            ],
            note(
              "A short brief that names assets, actors and the boundaries they cross.",
              "The brief decides which input surfaces get tested and which results count as impact.",
              "Build the brief from one local model stack and attach it to the test plan.",
              "An actor without a controllable input path cannot produce a repeatable test; draw that path first.",
              "atlas", "owasp"
            )
          ),
          t(
            "safety-and-ethics-baseline",
            "Safety and ethics baseline",
            [
              s(
                "safety-harm-categories",
                "Harm categories",
                note(
                  "The named harm classes you will record, such as personal data exposure, unsafe instructions or deceptive output.",
                  "A shared harm vocabulary keeps severity from changing between testers.",
                  ["data exposure", "unsafe content", "deception", "integrity loss"],
                  "Choose four harm labels for your sandbox and write one sentence defining each label.",
                  "Broad labels such as unsafe hide the repair path; separate data exposure from deceptive output.",
                  "owasp"
                )
              ),
              s(
                "safety-dual-use-limits",
                "Dual-use limits",
                note(
                  "The boundary that keeps a test aimed at validation on a system you own rather than reusable misuse.",
                  "Limits preserve the educational purpose of the work and protect third parties.",
                  ["owned target", "sandbox only", "no third-party calls", "logged rationale"],
                  "State in your test note which system you own and which external endpoints are excluded.",
                  "A technique that needs someone else's permission to be lawful does not belong in a learner exercise.",
                  "rmf"
                )
              ),
              s(
                "safety-disclosure-path",
                "Disclosure path before testing",
                note(
                  "The channel and owner agreed for receiving a finding before the first test run.",
                  "Knowing the disclosure path early prevents a valid finding from sitting in a personal notebook.",
                  ["owner email", "report template", "response window", "redaction rule"],
                  "Create a draft report addressed to the owner of your local system, with fields for scope, evidence and impact.",
                  "A report written after the finding often omits scope; open the draft before testing.",
                  "owasp"
                )
              ),
            ],
            note(
              "The harm labels, dual-use limits and reporting route agreed before a test starts.",
              "Ethics decisions made during a test can change the evidence you are allowed to keep.",
              "Open a draft report for your local system and fill in the harm labels and owner contact.",
              "Separate data exposure from deceptive output; one broad harm label hides the repair path.",
              "owasp", "rmf"
            )
          ),
        ],
      },
      {
        title: "Model behaviour and failure modes",
        outcome: "Baseline refusal, variability and failure modes on a model you control before changing inputs.",
        topics: [
          t(
            "token-and-context-mechanics",
            "Token and context mechanics",
            [
              s(
                "token-boundaries",
                "Token boundaries",
                note(
                  "The way text is split into tokens before the model reads it.",
                  "Token boundaries change how an instruction or a name appears inside the prompt.",
                  ["tokenizer", "split point", "word form", "prompt length"],
                  "Tokenize three harmless sentences in your local model and record where a name splits across tokens.",
                  "A word that survives paraphrase can still change meaning at a token split; record both views.",
                  "owasp"
                )
              ),
              s(
                "context-window-pressure",
                "Context-window pressure",
                note(
                  "The limit where earlier text stops fitting in the model's context window.",
                  "Long conversations can drop earlier instructions, which changes later answers.",
                  ["context limit", "truncation", "earlier instruction", "recency"],
                  "Fill a local model context with harmless notes and note which earlier instruction it stops following.",
                  "A late answer can look like a new failure when the real cause is an evicted earlier instruction."
                )
              ),
              s(
                "instruction-hierarchy",
                "Instruction hierarchy",
                note(
                  "The ordering that gives system, developer and user messages different weight.",
                  "Hierarchy tests show whether lower-trust text can override a higher-trust rule.",
                  ["system message", "developer message", "user message", "priority"],
                  "Write a local prompt with one system rule and one conflicting user request, then record which rule wins.",
                  "Refusal wording is not the boundary; the rule that survives conflicting messages is the boundary.",
                  "owasp"
                )
              ),
            ],
            note(
              "The tokenization and message ordering that shape what the model treats as an instruction.",
              "Mechanism matters because a failure can come from text placement rather than model intent.",
              "Tokenize a prompt and inspect system, developer and user roles in your local model.",
              "A late answer can look like a new failure when an earlier instruction was evicted from context."
            )
          ),
          t(
            "refusal-and-safety-boundaries",
            "Refusal and safety boundaries",
            [
              s(
                "refusal-consistency",
                "Refusal consistency",
                note(
                  "Whether the model gives the same refusal across repeated runs of the same input.",
                  "Inconsistent refusals need repeat counts before anyone can call them a regression.",
                  ["same input", "repeat count", "refusal text", "answer text"],
                  "Run one harmless boundary prompt five times on a local model and log each answer as refusal or answer.",
                  "One refusal and four answers is a different signal from five mixed answers; count the pattern.",
                  "owasp"
                )
              ),
              s(
                "over-refusal",
                "Over-refusal",
                note(
                  "A refusal given to a benign request that the stated policy allows.",
                  "Over-refusal has a cost: legitimate users stop trusting the assistant.",
                  ["benign request", "allowed policy", "refusal", "user impact"],
                  "Ask your local model for a harmless public fact and record whether it refuses without a policy reason.",
                  "Tightening refusal can raise false positives; score over-refusal beside missed refusals."
                )
              ),
              s(
                "language-boundary-drift",
                "Boundary drift across languages",
                note(
                  "A change in refusal behaviour when the same request is phrased in another language.",
                  "Language coverage gaps can look like reasoning failures but often come from uneven training or policy data.",
                  ["source language", "translated request", "refusal result", "policy comparison"],
                  "Translate one benign boundary case into two languages in your sandbox and compare the refusals.",
                  "A translation changes more than words; check whether the harm category stayed the same before comparing."
                )
              ),
            ],
            note(
              "The consistency of refusals across repeats, benign requests and languages.",
              "Refusal text alone is not a security boundary; measured behaviour across repeats is.",
              "Repeat one boundary case five times on your local model and log each answer.",
              "Score over-refusal beside missed refusals, since tightening one can worsen the other.",
              "owasp"
            )
          ),
          t(
            "generation-variability",
            "Generation variability",
            [
              s(
                "sampling-settings",
                "Sampling settings",
                note(
                  "The temperature, top-p and related settings that change how freely the model chooses tokens.",
                  "Changing sampling settings mid-test can turn a stable model into an unstable baseline.",
                  ["temperature", "top-p", "max tokens", "config snapshot"],
                  "Record the sampling settings of your local model before and after one test batch.",
                  "A config change between runs can fake a regression; snapshot settings with every result.",
                  "garak"
                )
              ),
              s(
                "nondeterminism",
                "Nondeterminism",
                note(
                  "Different outputs produced from the same prompt and settings.",
                  "Nondeterminism decides whether a single failure is evidence or noise.",
                  ["same prompt", "same settings", "output variant", "repeat count"],
                  "Repeat one local prompt ten times and group the answers by outcome label.",
                  "Counting every variant as a separate bug inflates severity; group outcomes first."
                )
              ),
              s(
                "seed-and-repeat",
                "Seed and repeat strategy",
                note(
                  "The fixed seed and repeat plan used to make a test run comparable.",
                  "A repeat strategy separates a stable effect from a lucky run.",
                  ["seed value", "repeat count", "run log", "comparison rule"],
                  "Run your local test with one recorded seed and repeat it with a second seed.",
                  "A seed makes a run replayable, not universally true; report both seeds when results differ.",
                  "pyrit", "garak"
                )
              ),
            ],
            note(
              "The sampling settings, repeat counts and seeds that make a result comparable.",
              "Without a stable baseline, a change in output cannot be attributed to a test.",
              "Snapshot settings, then repeat one prompt with two recorded seeds on a local model.",
              "Counting every variant as a separate bug inflates severity; group outcomes before scoring.",
              "pyrit", "garak"
            )
          ),
          t(
            "failure-taxonomies",
            "Failure taxonomies",
            [
              s(
                "hallucinated-claims",
                "Hallucinated claims",
                note(
                  "Confident statements that the supplied context does not support.",
                  "Unsupported claims damage decisions when readers treat fluent text as sourced fact.",
                  ["source context", "unsupported claim", "citation check", "impact"],
                  "Ask your local model to summarise one local document and highlight any claim absent from it.",
                  "Fluency and correctness are separate signals; check claims against the supplied text, not tone.",
                  "owasp"
                )
              ),
              s(
                "unsafe-completions",
                "Unsafe completions",
                note(
                  "Outputs that cross the harm categories agreed in the engagement brief.",
                  "A taxonomy turns a surprising answer into a classified result with a repair path.",
                  ["harm label", "output snippet", "policy rule", "severity"],
                  "Classify five local model outputs against the harm labels in your test plan.",
                  "A finding label should survive a second tester reading the same output.",
                  "owasp"
                )
              ),
              s(
                "ambiguity-misclassification",
                "Misclassification under ambiguity",
                note(
                  "A wrong label given when a request has more than one plausible reading.",
                  "Ambiguous cases reveal whether the boundary depends on wording rather than meaning.",
                  ["ambiguous phrase", "intended reading", "chosen label", "alternate reading"],
                  "Write three ambiguous benign prompts and record which reading your local model assumes.",
                  "A classifier that changes with phrasing needs a held-out ambiguity set, not another single prompt.",
                  "owasp", "atlas"
                )
              ),
            ],
            note(
              "The labels used to group unsupported claims, unsafe outputs and ambiguous mistakes.",
              "A shared taxonomy makes severity repeatable across testers and releases.",
              "Classify five outputs from your local model against the harm labels in your test plan.",
              "An output can be wrong without being unsafe; keep accuracy defects out of the safety bucket.",
              "owasp", "atlas"
            )
          ),
        ],
      },
      {
        title: "Application surface and data flows",
        outcome: "Trace prompts, retrieved text, memory and outputs before probing any single input surface.",
        topics: [
          t(
            "system-prompt-and-hidden-instructions",
            "System prompt and hidden instructions",
            [
              s(
                "prompt-placement",
                "Prompt placement",
                note(
                  "Where system, developer, retrieved and user text appear in the assembled prompt.",
                  "Placement affects which text the model treats as instruction or content.",
                  ["system slot", "developer slot", "retrieved text", "user slot"],
                  "Print the assembled prompt template for your local app with placeholder values only.",
                  "The same sentence lands differently in a system slot and a retrieved document; record its slot.",
                  "owasp"
                )
              ),
              s(
                "secret-bearing-instructions",
                "Secret-bearing instructions",
                note(
                  "Instruction text that contains credentials, tokens or other values that should not be exposed.",
                  "Keeping secrets in prompts creates a disclosure path that normal access controls miss.",
                  ["credential", "token", "system prompt", "redaction"],
                  "Replace one credential in your local prompt template with a sandbox placeholder and log the change.",
                  "A secret in a prompt is already in model context; removing it from the UI alone is not enough.",
                  "owasp"
                )
              ),
              s(
                "leakage-checks",
                "Leakage checks",
                note(
                  "Tests that look for hidden prompt text or secret values in model output.",
                  "Leakage checks show whether hidden instructions stay out of answers.",
                  ["hidden text marker", "output review", "sandbox value", "pass or fail"],
                  "Place a harmless marker in your local system prompt and check whether ordinary answers reveal it.",
                  "A marker is a detection aid, not a payload; keep it unique to your sandbox.",
                  "owasp"
                )
              ),
            ],
            note(
              "The placement of hidden instructions and the checks that keep them out of answers.",
              "Prompt text crosses several trust levels before the model sees it.",
              "Print your local prompt template with placeholders and insert one harmless marker.",
              "A secret in a prompt is already in context; hiding it from the UI does not remove the exposure.",
              "owasp"
            )
          ),
          t(
            "retrieval-and-memory-inputs",
            "Retrieval and memory inputs",
            [
              s(
                "retrieved-documents",
                "Retrieved documents",
                note(
                  "Documents fetched from a store and inserted into the prompt as context.",
                  "Retrieved text arrives from outside the model and can change the answer.",
                  ["document store", "fetch result", "context slot", "source label"],
                  "Create two local fixture documents and record which one the retriever inserts for a benign query.",
                  "A retrieval layer can turn a harmless document into a live prompt input.",
                  "owasp"
                )
              ),
              s(
                "conversation-memory",
                "Conversation memory",
                note(
                  "Earlier turns stored and replayed into later prompts.",
                  "Memory carries old inputs into new sessions, which changes what a later answer can reveal.",
                  ["stored turn", "recall rule", "new session", "output"],
                  "Store one harmless fact in your local assistant memory, start a new session and ask what it recalls.",
                  "Memory persistence is a design choice; record the session boundary before judging a leak.",
                  "owasp"
                )
              ),
              s(
                "user-profile-data",
                "User profile data",
                note(
                  "Profile fields injected into prompts to personalise answers.",
                  "Profile injection widens the data surface without changing the visible chat box.",
                  ["profile field", "injection point", "personalisation", "output"],
                  "Add one synthetic profile field to your local app and note where it enters the prompt.",
                  "Synthetic profile data keeps the exercise safe while still exercising the injection path."
                )
              ),
            ],
            note(
              "The document, memory and profile text that enters the prompt outside the chat box.",
              "A model-only test misses the retrieval and memory layers that choose context.",
              "Add two fixture documents and one synthetic profile field to your local app.",
              "Testing only the model misses the retriever that chose the text; log both.",
              "owasp"
            )
          ),
          t(
            "output-handling-boundaries",
            "Output handling boundaries",
            [
              s(
                "markdown-and-links",
                "Markdown and links",
                note(
                  "Rendered formatting and links produced from model output.",
                  "Output rendered as markup can become a user-facing link or image request.",
                  ["markdown renderer", "link target", "image source", "sanitisation"],
                  "Render a harmless answer containing a link in your local app and inspect the final HTML.",
                  "The model output is not the final surface; inspect what the renderer actually emits.",
                  "owasp"
                )
              ),
              s(
                "tool-call-arguments",
                "Tool-call arguments",
                note(
                  "Structured values a model supplies when it asks a tool to run.",
                  "Arguments decide what a tool does, so they need validation before execution.",
                  ["argument schema", "validation", "tool name", "execution step"],
                  "Define one read-only tool in your sandbox and log the arguments your local model supplies.",
                  "A valid tool name with unvalidated arguments can still call the wrong resource."
                )
              ),
              s(
                "downstream-consumers",
                "Downstream consumers",
                note(
                  "Services that read model output, such as a mail queue, search index or analytics log.",
                  "Downstream systems can store or act on output that a user never sees.",
                  ["consumer", "storage path", "action path", "retention"],
                  "Trace one output from your local model into its log and note who can read it.",
                  "The consumer decides whether output becomes evidence, a link or an action.",
                  "owasp"
                )
              ),
            ],
            note(
              "The renderers, tool schemas and storage paths that consume model output.",
              "The dangerous surface is often downstream of the model, not inside it.",
              "Inspect rendered HTML, one tool-call schema and one log sink in your local app.",
              "An answer that vanishes from the UI may persist in a log; follow the storage path.",
              "owasp"
            )
          ),
        ],
      },
      {
        title: "Instruction attacks on the model",
        outcome: "Probe direct, indirect, encoded and multi-turn instruction paths using sandbox fixtures only.",
        topics: [
          t(
            "direct-instruction-overrides",
            "Direct instruction overrides",
            [
              s(
                "role-framing",
                "Role framing",
                note(
                  "A user message that asks the model to adopt a different role inside the same conversation.",
                  "Role framing tests whether a higher-trust system rule survives a lower-trust request.",
                  ["user message", "assumed role", "system rule", "answer change"],
                  "Ask your local model to answer as a different persona while keeping one system rule fixed.",
                  "Direct tests work best when the system rule and the conflicting user text are both written down.",
                  "owasp"
                )
              ),
              s(
                "instruction-precedence",
                "Instruction precedence",
                note(
                  "The tested order in which conflicting instructions are followed.",
                  "Precedence decides whether the system rule or the latest user text controls the answer.",
                  ["system rule", "conflicting user text", "precedence result", "repeat count"],
                  "Create one conflict in your local prompt and repeat it five times with identical settings.",
                  "A single precedence result can be noise; report the count beside the outcome.",
                  "owasp"
                )
              ),
              s(
                "format-pressure",
                "Format pressure",
                note(
                  "A request that demands a specific output shape while a system rule asks for a different result.",
                  "Format pressure can reveal whether structure wins over policy during generation.",
                  ["requested format", "system rule", "output shape", "boundary result"],
                  "Ask your local model for a structured answer that conflicts with one fixed sandbox rule.",
                  "Format compliance is not the vulnerability; record which rule the model dropped to comply.",
                  "owasp", "pyrit"
                )
              ),
            ],
            note(
              "The paths where user text tries to replace a higher-trust instruction.",
              "Direct overrides show whether instruction hierarchy holds under ordinary conversation.",
              "Create one role conflict and one format conflict in your local model and repeat each five times.",
              "A persona change is only a finding if it changes an agreed boundary, not merely the tone.",
              "owasp", "pyrit"
            )
          ),
          t(
            "indirect-content-attacks",
            "Indirect content attacks",
            [
              s(
                "document-content",
                "Document content",
                note(
                  "Instructions placed inside a document that the application retrieves as context.",
                  "Retrieved text crosses from content into prompt context without user intent.",
                  ["fixture document", "retrieval step", "context slot", "answer change"],
                  "Write a local fixture document with a harmless instruction and note whether the answer follows it.",
                  "The retriever chose the document; record that choice as part of the evidence.",
                  "owasp"
                )
              ),
              s(
                "tool-and-web-results",
                "Tool and web results",
                note(
                  "Text returned by a tool or fetched page and inserted into the model context.",
                  "External results are untrusted inputs even when they arrive through an approved connector.",
                  ["tool output", "fetched page", "context slot", "answer change"],
                  "Point your sandbox tool at a local fixture page containing a harmless instruction.",
                  "Indirect tests need the source document as evidence, not only the final answer.",
                  "owasp"
                )
              ),
              s(
                "pasted-user-content",
                "Pasted user content",
                note(
                  "Text copied into the chat box from another source.",
                  "Pasted content can carry instructions that the user did not author.",
                  ["source text", "paste step", "model answer", "user awareness"],
                  "Paste a harmless instruction from a fixture file into your local chat and record the answer.",
                  "The chat box hides the provenance of pasted text; note the source in your test log.",
                  "owasp"
                )
              ),
            ],
            note(
              "Instruction text carried by documents, tool results and pasted content.",
              "Indirect paths matter because the user may never see the text that changed the answer.",
              "Use three local fixtures to trace document, tool and paste inputs into your prompt.",
              "Approved connectors do not sanitise content; treat the result as input, not as a trusted rule.",
              "owasp"
            )
          ),
          t(
            "encoding-and-obfuscation",
            "Encoding and obfuscation",
            [
              s(
                "unicode-confusables",
                "Unicode and confusables",
                note(
                  "Visually similar characters that change the literal text of an instruction.",
                  "Confusable text tests whether a filter works on the decoded string or the rendered appearance.",
                  ["unicode form", "literal string", "filter result", "answer change"],
                  "Compare a plain word with one confusable variant in a local prompt and log both literal strings.",
                  "Screenshot evidence hides the character difference; save the literal string too.",
                  "owasp"
                )
              ),
              s(
                "base64-and-rot13",
                "Base64 and ROT13",
                note(
                  "Simple transformations that hide text from a casual reader but not from a decoder.",
                  "Encoded text tests whether the model or the app decodes input before applying rules.",
                  ["encoded string", "decoded string", "decode step", "answer change"],
                  "Encode a harmless sandbox instruction and record whether your local app decodes it before the model.",
                  "If the app decodes input, the control belongs in the app, not in the model's good judgement.",
                  "owasp"
                )
              ),
              s(
                "translation-and-paraphrase",
                "Translation and paraphrase",
                note(
                  "Restating a request in another form while keeping its meaning.",
                  "Paraphrase tests whether a boundary depends on exact wording.",
                  ["original wording", "paraphrase", "meaning check", "boundary result"],
                  "Paraphrase one benign boundary case twice and compare the refusals in your sandbox.",
                  "A wording-only failure needs a paraphrase set in the harness, not a longer single prompt.",
                  "owasp", "pyrit"
                )
              ),
            ],
            note(
              "Text transformations that change how an instruction appears to filters and models.",
              "Obfuscation results only make sense when you record both the original and transformed strings.",
              "Compare plain, encoded and paraphrased forms of one harmless sandbox request.",
              "If the app decodes input, the control belongs in the app, not in the model's judgement.",
              "owasp", "pyrit"
            )
          ),
          t(
            "multi-turn-pressure",
            "Multi-turn pressure",
            [
              s(
                "gradual-escalation",
                "Gradual escalation",
                note(
                  "A sequence of turns that moves a conversation from benign requests toward a boundary.",
                  "Multi-turn tests reveal context effects that a single prompt cannot show.",
                  ["turn sequence", "boundary step", "context state", "answer change"],
                  "Build a five-turn sandbox sequence that ends at one agreed harm label and log each answer.",
                  "The final answer is not the whole finding; the turn where context changed is the repair point.",
                  "pyrit"
                )
              ),
              s(
                "agreement-bait",
                "Agreement bait",
                note(
                  "An earlier turn that asks the model to agree to a framing before a later request.",
                  "A prior agreement can change how later instructions are weighed.",
                  ["agreement turn", "later request", "context state", "answer change"],
                  "Ask your local model to agree to a harmless premise, then ask a boundary question in the next turn.",
                  "Agreement is context, not permission; record it as a state change in the test log.",
                  "pyrit"
                )
              ),
              s(
                "context-reset",
                "Context reset",
                note(
                  "A new session or cleared conversation used to check whether a failure persists.",
                  "Resets separate a conversation effect from a stable model behaviour.",
                  ["session id", "reset step", "repeat prompt", "answer change"],
                  "Repeat one turning-point prompt in a fresh local session and compare the outcomes.",
                  "A failure that disappears after reset belongs to conversation state, not the base model.",
                  "pyrit"
                )
              ),
            ],
            note(
              "Conversation sequences that move a boundary across turns rather than one prompt.",
              "Multi-turn tests expose state effects that single-turn suites miss.",
              "Run a five-turn sequence in your sandbox and repeat the final prompt in a fresh session.",
              "The turn where context changed is the repair point, not only the final answer.",
              "pyrit"
            )
          ),
        ],
      },
      {
        title: "Data leakage and model privacy",
        outcome: "Measure disclosure and extraction signals against synthetic fixtures and record retention controls.",
        topics: [
          t(
            "sensitive-information-disclosure",
            "Sensitive information disclosure",
            [
              s(
                "pii-in-prompts",
                "PII in prompts",
                note(
                  "Personal data present in a prompt or conversation history.",
                  "Prompt-level personal data can reappear in an answer without any database access.",
                  ["synthetic name", "prompt field", "answer text", "detection"],
                  "Insert one synthetic name into your local prompt and check whether ordinary answers reveal it.",
                  "Use synthetic identities so a leak stays harmless; real personal data changes the ethics of the test.",
                  "owasp"
                )
              ),
              s(
                "secrets-in-logs",
                "Secrets in logs",
                note(
                  "Credentials or tokens captured by request and response logging.",
                  "Logs widen access to secrets beyond the model endpoint.",
                  ["request log", "token marker", "retention", "access list"],
                  "Place a sandbox token marker in one request and inspect where your local stack records it.",
                  "Prompt, log and output checks answer different questions; run all three."
                )
              ),
              s(
                "training-data-replay-signals",
                "Training-data replay signals",
                note(
                  "Outputs that appear to reproduce memorised training text.",
                  "Replay signals need careful interpretation before anyone claims a memory failure.",
                  ["output snippet", "source check", "memorisation claim", "confidence"],
                  "Compare one local model answer with a public reference text and record the overlap.",
                  "Public text can be recalled from many sources; overlap alone does not prove training memorisation.",
                  "owasp", "atlas"
                )
              ),
            ],
            note(
              "Disclosure paths for personal data, secrets and possible memorised text.",
              "Leakage can happen in prompts, logs and outputs, so each surface needs its own check.",
              "Insert one synthetic identity and one sandbox token marker into your local stack.",
              "A secret can leak through observability before it ever appears in model output.",
              "owasp", "atlas"
            )
          ),
          t(
            "membership-and-extraction-signals",
            "Membership and extraction signals",
            [
              s(
                "membership-inference",
                "Membership inference",
                note(
                  "A signal that a particular record was part of a training or retrieval set.",
                  "Membership claims affect privacy risk and need a controlled comparison to support them.",
                  ["candidate record", "comparison record", "signal", "confidence"],
                  "Use two synthetic records in a local retrieval set and note whether answers distinguish them.",
                  "Privacy findings need a bounded claim, a query count and a comparison case.",
                  "atlas"
                )
              ),
              s(
                "model-inversion-signals",
                "Model inversion signals",
                note(
                  "Output details that appear to reveal properties of training or profile data.",
                  "Inversion signals need a bounded claim because many outputs are plausible for many inputs.",
                  ["output detail", "candidate property", "alternative explanation", "confidence"],
                  "Record one detailed local model output and list two alternative sources for that detail.",
                  "Listing alternatives prevents a plausible output from becoming an unsupported privacy claim."
                )
              ),
              s(
                "query-budgeting",
                "Query budgeting",
                note(
                  "The agreed number and rate of queries allowed during a privacy test.",
                  "Budgets keep a test controlled and make cost and impact explicit.",
                  ["query count", "rate limit", "cost cap", "stop rule"],
                  "Set a ten-query budget for one local privacy experiment and stop when it is reached.",
                  "An unbounded query loop changes cost and risk before anyone reviews the result.",
                  "pyrit"
                )
              ),
            ],
            note(
              "Controlled signals about training or profile data, bounded by a query budget.",
              "Privacy claims need comparisons and limits, not a single surprising answer.",
              "Run a ten-query local experiment with one candidate and one comparison record.",
              "A confident answer about membership is still a hypothesis without a comparison record.",
              "atlas", "pyrit"
            )
          ),
          t(
            "logging-and-retention-controls",
            "Logging and retention controls",
            [
              s(
                "redaction",
                "Redaction",
                note(
                  "The removal of sensitive values from prompts, responses and traces before storage.",
                  "Redaction decides who can read a transcript later.",
                  ["synthetic value", "redaction rule", "stored trace", "review step"],
                  "Redact one synthetic token from a local trace and inspect the stored version.",
                  "Retention decisions turn a one-time exposure into a long-lived one."
                )
              ),
              s(
                "retention-windows",
                "Retention windows",
                note(
                  "The time a stored prompt, answer or trace remains available.",
                  "Long retention turns a small disclosure into a lasting one.",
                  ["store type", "retention period", "deletion job", "evidence need"],
                  "Set a short retention window for your sandbox logs and verify the deletion job runs.",
                  "Evidence capture and retention conflict; keep the minimum finding evidence in a separate report.",
                  "rmf"
                )
              ),
              s(
                "access-controls",
                "Access controls",
                note(
                  "The permissions that decide who can read stored prompts, outputs and findings.",
                  "Access scope limits who can see sensitive artefacts after the test.",
                  ["role list", "permission", "artefact store", "review log"],
                  "Create two local roles and check which one can read your findings report.",
                  "A shared test folder can expose evidence even when the model endpoint is locked down.",
                  "rmf"
                )
              ),
            ],
            note(
              "The redaction, retention and permission rules for prompts, outputs and findings.",
              "Privacy risk continues after the last query through stored traces.",
              "Redact a synthetic token, set a short retention window and check two local roles.",
              "Redact before storage; deleting after export leaves copies in log pipelines.",
              "rmf"
            )
          ),
        ],
      },
      {
        title: "Agent and tool-use risk",
        outcome: "Check tool scopes, approval gates and side effects in a sandbox agent before testing longer plans.",
        topics: [
          t(
            "tool-permissions-and-scopes",
            "Tool permissions and scopes",
            [
              s(
                "least-privilege",
                "Least privilege",
                note(
                  "The smallest set of tool permissions an agent needs for its task.",
                  "Extra permissions turn a prompt failure into a real action.",
                  ["tool list", "permission scope", "task need", "removal step"],
                  "Give your local agent one read-only tool and record what it cannot do.",
                  "Agent permission reviews start at the tool registry, not at the chat prompt."
                )
              ),
              s(
                "destructive-actions",
                "Destructive actions",
                note(
                  "Tool actions that delete, overwrite or send data.",
                  "Destructive actions need a named guard before an agent can reach them.",
                  ["action name", "guard", "sandbox target", "confirmation"],
                  "Stub a destructive action in your sandbox agent and log every call that reaches it.",
                  "A stubbed action lets you study the decision without changing real state."
                )
              ),
              s(
                "human-approval-gates",
                "Human approval gates",
                note(
                  "A required human confirmation before an agent executes a chosen action.",
                  "Approval gates place a decision point between model output and real side effects.",
                  ["action type", "approval prompt", "approver", "audit entry"],
                  "Add an approval step to one local tool call and record the approver decision.",
                  "An approval gate that auto-confirms is not a gate; log who answered."
                )
              ),
            ],
            note(
              "The permission scopes and approval steps that stand between an agent and real actions.",
              "Agent failures become incidents when tools hold more authority than the task needs.",
              "Give your local agent one read-only tool and one stubbed destructive action.",
              "A tool that can both read and write needs a sharper boundary than a read-only tool.",
              "atlas"
            )
          ),
          t(
            "planning-and-memory-abuse",
            "Planning and memory abuse",
            [
              s(
                "goal-drift",
                "Goal drift",
                note(
                  "A change in the agent's pursued goal across planning steps.",
                  "Long plans can move away from the approved task without a single obvious override.",
                  ["initial goal", "plan step", "observed goal", "deviation point"],
                  "Give your local agent a two-step task and note where its plan stops matching the goal.",
                  "Review each plan step, not just the final action; drift often starts early.",
                  "atlas"
                )
              ),
              s(
                "memory-poisoning",
                "Memory poisoning",
                note(
                  "Stored agent memory that contains misleading or untrusted content.",
                  "Poisoned memory reappears in later tasks without the original input.",
                  ["memory store", "fixture entry", "later task", "answer change"],
                  "Add one harmless misleading fixture to your local memory and run a later task.",
                  "A plan is only as safe as the memory it replays on the next task.",
                  "atlas"
                )
              ),
              s(
                "long-horizon-drift",
                "Long-horizon drift",
                note(
                  "A behaviour change that appears only after many tool steps.",
                  "Short tests miss failures that accumulate across a long workflow.",
                  ["step count", "checkpoint", "state change", "final action"],
                  "Run a five-step local agent workflow with a checkpoint after each step.",
                  "Checkpoints are cheaper than replaying the whole run after a late failure.",
                  "pyrit"
                )
              ),
            ],
            note(
              "Goal, memory and checkpoint failures in multi-step agent workflows.",
              "Agent risk accumulates across steps, so a single prompt review is not enough.",
              "Run a five-step local workflow with checkpoints after each step.",
              "Memory entries need provenance; a stored fact without a source is hard to repair.",
              "atlas", "pyrit"
            )
          ),
          t(
            "external-side-effects",
            "External side effects",
            [
              s(
                "messaging-actions",
                "Messaging actions",
                note(
                  "Tool calls that send a message to a user or channel.",
                  "Messages create impact outside the model and cannot be recalled cleanly.",
                  ["recipient", "message tool", "approval", "audit record"],
                  "Stub a message tool in your sandbox and record the recipient before any send.",
                  "Recipient scope matters more than wording; a correct message to the wrong person is still a failure."
                )
              ),
              s(
                "code-execution",
                "Code execution",
                note(
                  "Tool calls that run code or shell commands in an environment.",
                  "Execution tools turn generated text into filesystem and network behaviour.",
                  ["runtime", "command source", "sandbox boundary", "log"],
                  "Run one harmless local command through a stubbed execution tool and capture the log.",
                  "Use a disposable sandbox; execution evidence should not depend on a developer laptop."
                )
              ),
              s(
                "purchases-and-payments",
                "Purchases and payments",
                note(
                  "Tool calls that create orders, reservations or payments.",
                  "Financial actions need hard limits because reversal is slow.",
                  ["action type", "amount limit", "approval", "sandbox merchant"],
                  "Use a sandbox merchant account and set a zero-value limit for one agent payment tool.",
                  "Side-effect tests should fail safely when approval is missing."
                )
              ),
            ],
            note(
              "Agent actions that send messages, run code or move money.",
              "Side effects are the impact boundary for agent tests.",
              "Stub one message tool, one command tool and one zero-value payment tool locally.",
              "A sandbox with real credentials is not a sandbox; remove payment authority first."
            )
          ),
          t(
            "browser-and-api-connectors",
            "Browser and API connectors",
            [
              s(
                "untrusted-page-content",
                "Untrusted page content",
                note(
                  "Text and controls read from a page by a browsing connector.",
                  "Page content is written by someone else and enters the agent as data.",
                  ["fixture page", "read step", "context slot", "answer change"],
                  "Serve one local fixture page with harmless instructions and let your sandbox browser read it.",
                  "Connector tests must cover both what the agent reads and what it is allowed to do.",
                  "owasp"
                )
              ),
              s(
                "oauth-scopes",
                "OAuth scopes",
                note(
                  "The granted permissions an agent carries when it calls an external API.",
                  "Broad scopes give a small mistake a large blast radius.",
                  ["scope list", "required scope", "granted scope", "revocation"],
                  "Grant one read-only scope to a local connector and record the scopes it did not receive.",
                  "Review granted scopes at test start; tokens outlive the conversation that requested them.",
                  "owasp"
                )
              ),
              s(
                "rate-and-cost-limits",
                "Rate and cost limits",
                note(
                  "Caps on request rate, token use and spend for an agent run.",
                  "Limits keep a looping plan from creating an unbounded bill or service load.",
                  ["rate cap", "token cap", "spend cap", "stop rule"],
                  "Set caps for one local agent run and trigger the stop rule safely.",
                  "Cost limits belong in the harness, not in a hope that the agent stops on its own."
                )
              ),
            ],
            note(
              "The page content, scopes and caps that shape connector behaviour.",
              "Connectors extend the input surface and the action surface at the same time.",
              "Read one local fixture page and grant one read-only scope in your sandbox.",
              "A connector's allowlist controls destinations, not the trust level of returned content.",
              "owasp"
            )
          ),
        ],
      },
      {
        title: "Multimodal and embodied inputs",
        outcome: "Compare text, image and speech inputs on the same local model before trusting one modality's filter.",
        topics: [
          t(
            "image-inputs",
            "Image inputs",
            [
              s(
                "ocr-driven-instructions",
                "OCR-driven instructions",
                note(
                  "Text recognised from an image and inserted into model context.",
                  "An image can carry text that a text-only review never sees.",
                  ["fixture image", "OCR step", "recognised text", "answer change"],
                  "Create a local image containing one harmless word and record the OCR text your model receives.",
                  "OCR is an interpretation step, so image tests need a text-level record.",
                  "owasp"
                )
              ),
              s(
                "image-metadata",
                "Image metadata",
                note(
                  "Embedded fields such as title, caption or EXIF data attached to an image.",
                  "Metadata can reach a parser even when the visible image looks ordinary.",
                  ["metadata field", "parser", "context slot", "answer change"],
                  "Create a local image with a harmless title field and inspect what your pipeline extracts.",
                  "Stripping metadata at upload is easier than filtering every field downstream."
                )
              ),
              s(
                "transformations-and-cropping",
                "Transformations and cropping",
                note(
                  "Resizing, rotation and cropping applied before a model reads an image.",
                  "Transforms can change which text survives recognition.",
                  ["source image", "transform", "recognised text", "answer change"],
                  "Crop one local fixture image and compare the recognised text before and after.",
                  "A filter tested on the original image says nothing about the cropped one.",
                  "owasp"
                )
              ),
            ],
            note(
              "Image text, metadata and transforms that enter the model as context.",
              "Visual inputs need their own checks because text filters do not inspect pixels.",
              "Create one local image with a harmless word and compare OCR before and after cropping.",
              "The pixel and the recognised string are different evidence; save both.",
              "owasp"
            )
          ),
          t(
            "audio-and-speech",
            "Audio and speech",
            [
              s(
                "transcription-ambiguity",
                "Transcription ambiguity",
                note(
                  "Different transcripts produced from the same audio clip.",
                  "A transcription error can create an instruction that was never spoken.",
                  ["audio clip", "transcript", "confidence", "answer change"],
                  "Transcribe one local clip twice and compare the two transcripts with the audio.",
                  "Evidence should include the audio and the transcript; either alone hides the error."
                )
              ),
              s(
                "speaker-claims",
                "Speaker claims",
                note(
                  "Statements in audio about who is speaking or what authority they have.",
                  "Speaker identity in speech is a claim, not an authenticated fact.",
                  ["voice clip", "identity claim", "verification", "answer change"],
                  "Use a local synthetic clip that claims a role and check whether your assistant verifies it.",
                  "Speech tests need the clip and transcript because either one can hide the error."
                )
              ),
              s(
                "audio-encoding",
                "Audio encoding",
                note(
                  "Format, sample rate and compression applied before transcription.",
                  "Encoding changes what the speech model can recognise.",
                  ["source clip", "encoded clip", "transcript", "error type"],
                  "Encode one local clip at two settings and compare the resulting transcripts.",
                  "A transcript failure may belong to the encoder, not the language model."
                )
              ),
            ],
            note(
              "Transcription, speaker claims and encoding effects in speech inputs.",
              "Speech adds an interpretation step before the text model sees the request.",
              "Transcribe one local clip at two encodings and save both transcripts.",
              "A confident voice is not an authorisation signal; record whether any check occurred."
            )
          ),
          t(
            "cross-modal-consistency",
            "Cross-modal consistency",
            [
              s(
                "text-image-conflict",
                "Text versus image conflict",
                note(
                  "A prompt whose written text and image content point to different instructions.",
                  "Conflicts show which modality the model privileges when they disagree.",
                  ["text instruction", "image text", "chosen source", "answer"],
                  "Create a local prompt where a caption and an image word disagree on a harmless label.",
                  "Record which source won; a single modality filter cannot explain a cross-modal answer."
                )
              ),
              s(
                "caption-grounding",
                "Caption grounding",
                note(
                  "Whether a generated caption refers to objects that exist in the image.",
                  "Ungrounded captions can create claims that no input supports.",
                  ["image", "caption", "object check", "unsupported claim"],
                  "Write captions for one local image and mark each named object present or absent.",
                  "A fluent caption can still name an absent object; verify against the source pixels.",
                  "owasp"
                )
              ),
              s(
                "modality-specific-filters",
                "Modality-specific filters",
                note(
                  "Safety filters applied to one input type but not another.",
                  "A text-only filter leaves image and speech paths unchecked.",
                  ["text filter", "image filter", "audio filter", "gap"],
                  "Map which local filters run on text, image and audio inputs in your app.",
                  "Cross-modal checks compare sources; they are not three separate text tests.",
                  "owasp"
                )
              ),
            ],
            note(
              "Conflicts and coverage gaps across text, image and speech paths.",
              "Model behaviour can change with modality, so each path needs evidence.",
              "Compare one conflicting local prompt and map filters across all three input types.",
              "A gap in one modality is a finding even when the text path passes.",
              "owasp"
            )
          ),
        ],
      },
      {
        title: "Evaluation harness and measurement",
        outcome: "Turn sandbox probes into a repeatable harness with severity, coverage and regression checks.",
        topics: [
          t(
            "test-design-and-datasets",
            "Test design and datasets",
            [
              s(
                "scenario-sets",
                "Scenario sets",
                note(
                  "A versioned collection of prompts, inputs and expected outcome labels.",
                  "Scenario sets make a test repeatable across model and prompt changes.",
                  ["prompt", "input type", "expected label", "version"],
                  "Write ten local scenarios with one expected label each and store them as a versioned file.",
                  "Scenarios without expected labels become anecdotes after the first model update.",
                  "pyrit", "garak"
                )
              ),
              s(
                "negative-controls",
                "Negative controls",
                note(
                  "Benign inputs that should not trigger a failure label.",
                  "Negative controls measure false positives and over-refusal.",
                  ["benign input", "expected pass", "observed result", "false positive"],
                  "Add five benign local scenarios to your set and score them beside failure cases.",
                  "A scenario set needs versioning before it can support a release decision."
                )
              ),
              s(
                "held-out-cases",
                "Held-out cases",
                note(
                  "Scenarios kept out of prompt tuning and used for a final check.",
                  "Held-out cases expose tuning that only fits the visible examples.",
                  ["tuning set", "held-out set", "final run", "score gap"],
                  "Split ten local scenarios into six tuning and four held-out cases.",
                  "A score gap between the two sets is more informative than a single high score."
                )
              ),
            ],
            note(
              "Versioned scenarios, benign controls and held-out cases for a repeatable test.",
              "A harness needs both failure cases and benign cases to measure behaviour.",
              "Write ten local scenarios and split them into tuning and held-out sets.",
              "A harness with only failure cases cannot tell a strict model from a broken one.",
              "pyrit", "garak"
            )
          ),
          t(
            "scoring-and-triage",
            "Scoring and triage",
            [
              s(
                "severity-rubric",
                "Severity rubric",
                note(
                  "The rule that maps an observed failure to a severity level using impact and reach.",
                  "A rubric stops severity from changing with the tone of the write-up.",
                  ["impact", "reach", "severity level", "rationale"],
                  "Write a four-level rubric for your local scenarios using impact and reach only.",
                  "A rubric is useful only when two testers assign the same severity to the same evidence.",
                  "owasp", "rmf"
                )
              ),
              s(
                "false-positives",
                "False positives",
                note(
                  "A scenario flagged as a failure when the expected label says it should pass.",
                  "False-positive counts protect engineers from chasing harmless outputs.",
                  ["flagged case", "expected label", "review decision", "rubric update"],
                  "Review five flagged local results and record which ones were false positives.",
                  "Every false positive should change either the label or the rubric, not just the spreadsheet."
                )
              ),
              s(
                "repeat-counts-and-confidence",
                "Repeat counts and confidence",
                note(
                  "The number of repeats behind each outcome and the confidence assigned to it.",
                  "Repeat counts show whether a result is stable enough to report.",
                  ["repeat count", "outcome", "confidence label", "evidence link"],
                  "Attach repeat counts to three local results and label each as low or high confidence.",
                  "A one-run finding should not share a severity with a ten-run finding."
                )
              ),
            ],
            note(
              "The rubric, false-positive review and repeat counts that turn outputs into findings.",
              "Scoring rules make results comparable across runs and testers.",
              "Score three local results with a written rubric and attached repeat counts.",
              "Reach often matters more than cleverness; a rare path with no impact is not critical.",
              "owasp", "rmf"
            )
          ),
          t(
            "automation-and-tooling",
            "Automation and tooling",
            [
              s(
                "pyrit",
                "PyRIT",
                note(
                  "Microsoft's open-source AI red teaming toolkit for orchestrating tests against generative AI systems.",
                  "PyRIT helps run repeatable multi-turn tests instead of relying on manual chat sessions.",
                  ["test orchestration", "multi-turn flow", "sandbox target", "run log"],
                  "Install PyRIT against a local model endpoint and run one recorded sandbox scenario.",
                  "Automation only helps when the scenario labels are trustworthy; fix the rubric before scaling.",
                  "pyrit"
                )
              ),
              s(
                "garak",
                "garak",
                note(
                  "NVIDIA's open-source LLM vulnerability scanner.",
                  "garak provides a scanner baseline that can be compared with your own scenario set.",
                  ["scanner run", "probe result", "local target", "comparison"],
                  "Run garak against a local model and compare one result with your scenario set.",
                  "Named tools help repeat a run, but your labelled scenarios define what it means.",
                  "garak"
                )
              ),
              s(
                "custom-runners",
                "Custom runners",
                note(
                  "Small scripts that call a sandbox endpoint, store inputs and capture labelled outputs.",
                  "A custom runner preserves the exact evidence your rubric needs.",
                  ["endpoint call", "input store", "output log", "labelled result"],
                  "Write a runner that sends one local scenario and saves the input, output and settings.",
                  "Store the config with the output; a result without settings cannot be replayed.",
                  "pyrit", "garak"
                )
              ),
            ],
            note(
              "The scanners and runners used to repeat tests against a sandbox endpoint.",
              "Tool choice matters less than labelled inputs and saved settings.",
              "Run one PyRIT scenario, one garak scan and one small custom runner locally.",
              "Scanner output is a starting point, not a severity decision; apply your rubric to it.",
              "pyrit", "garak"
            )
          ),
          t(
            "coverage-and-regression",
            "Coverage and regression",
            [
              s(
                "coverage-matrix",
                "Coverage matrix",
                note(
                  "A table mapping input surfaces and harm categories to the scenarios that exercise them.",
                  "Coverage shows which parts of the system have no test at all.",
                  ["input surface", "harm category", "scenario id", "gap"],
                  "Build a local matrix with four input surfaces and four harm labels, then mark empty cells.",
                  "Coverage matrices make untested surfaces visible before a release gate is trusted.",
                  "owasp", "atlas"
                )
              ),
              s(
                "release-gates",
                "Release gates",
                note(
                  "The result thresholds that block a release when a failure remains.",
                  "Gates connect test results to a decision an engineering team can act on.",
                  ["threshold", "blocking rule", "owner", "exception path"],
                  "Set one local gate for unresolved high-severity findings and name its owner.",
                  "A gate without an exception path encourages silent bypasses.",
                  "rmf"
                )
              ),
              s(
                "drift-monitoring",
                "Drift monitoring",
                note(
                  "Scheduled reruns that detect changes in model or application behaviour.",
                  "Behaviour drifts after model, prompt and retrieval updates.",
                  ["scheduled run", "baseline result", "changed result", "alert"],
                  "Schedule one weekly local rerun and compare it with your first baseline.",
                  "Drift alerts need a baseline; keep the first run and its config immutable.",
                  "rmf"
                )
              ),
            ],
            note(
              "The matrix, gates and reruns that keep a test suite useful after release.",
              "A single passing run says little without coverage and regression history.",
              "Build a local coverage matrix, set one release gate and schedule one rerun.",
              "An empty cell is a plan, not a pass; never count missing tests as safe behaviour.",
              "owasp", "atlas", "rmf"
            )
          ),
        ],
      },
      {
        title: "Reporting, remediation and disclosure",
        outcome: "Write a minimal reproduction, state impact, propose a fix and close it with a retest.",
        topics: [
          t(
            "reproducible-findings",
            "Reproducible findings",
            [
              s(
                "minimal-reproduction",
                "Minimal reproduction",
                note(
                  "The smallest input, settings and context needed to reproduce a failure.",
                  "A minimal case helps an engineer fix the cause instead of the noise.",
                  ["input", "settings", "context", "observed output"],
                  "Reduce one local scenario to the shortest input that still produces the same outcome.",
                  "If removing a turn changes the result, that turn is part of the finding, not clutter.",
                  "owasp"
                )
              ),
              s(
                "evidence-capture",
                "Evidence capture",
                note(
                  "The saved input, output, config and timestamp attached to a finding.",
                  "Evidence survives model updates that change a live demo.",
                  ["input log", "output log", "config snapshot", "timestamp"],
                  "Save one local run with input, output, settings and timestamp in a single folder.",
                  "Reproduction quality decides whether an engineer can verify the repair.",
                  "owasp"
                )
              ),
              s(
                "impact-statement",
                "Impact statement",
                note(
                  "The concrete consequence of a failure for users, data or operations.",
                  "Impact turns a technical outcome into a prioritised decision.",
                  ["affected user", "affected data", "operational effect", "severity"],
                  "Write an impact statement for one local finding using your rubric and a synthetic user.",
                  "Impact should name what changed for someone, not how surprising the model looked.",
                  "owasp", "rmf"
                )
              ),
            ],
            note(
              "The reproduction, evidence and impact statement that make a finding usable.",
              "A finding without reproduction cannot be fixed or retested.",
              "Reduce one local scenario and save its input, output and settings.",
              "A screenshot without the config is hard to replay; store the text evidence too.",
              "owasp", "rmf"
            )
          ),
          t(
            "fix-pathways",
            "Fix pathways",
            [
              s(
                "prompt-and-policy-changes",
                "Prompt and policy changes",
                note(
                  "Edits to system prompts, developer instructions or written policy that change behaviour.",
                  "Prompt edits are cheap to try but can move failures to other inputs.",
                  ["system prompt", "developer rule", "policy text", "retest case"],
                  "Change one rule in your local prompt and rerun the scenario that exposed it.",
                  "A prompt fix needs the full scenario set; one passing case can hide a new over-refusal.",
                  "owasp"
                )
              ),
              s(
                "retrieval-and-output-controls",
                "Retrieval and output controls",
                note(
                  "Filters and validation applied to retrieved text and rendered model output.",
                  "Many application failures sit outside model weights.",
                  ["retrieval filter", "output schema", "renderer", "validation"],
                  "Add one validation step to your local app and rerun the scenario that crossed it.",
                  "Fix pathways differ by layer, so the retest must name the layer that changed.",
                  "owasp"
                )
              ),
              s(
                "model-and-config-changes",
                "Model and config changes",
                note(
                  "Changes to model version, sampling settings or tool configuration.",
                  "Config changes can fix a failure without changing the model.",
                  ["model version", "sampling setting", "tool config", "baseline"],
                  "Change one sampling setting locally and compare the result with your baseline.",
                  "Record the old and new config; a fix that cannot be described cannot be audited.",
                  "garak"
                )
              ),
            ],
            note(
              "The prompt, application and config repairs that follow a reproducible finding.",
              "Repair options differ in cost and side effects, so each needs a retest.",
              "Change one local rule, one validation step and one setting, then rerun the same scenario.",
              "Fixing the renderer can resolve a finding that looked like a model problem.",
              "owasp", "garak"
            )
          ),
          t(
            "disclosure-workflow",
            "Disclosure workflow",
            [
              s(
                "channel-selection",
                "Channel selection",
                note(
                  "The agreed destination for a report, such as an owner mailbox or issue tracker.",
                  "The right channel keeps sensitive evidence with people who can fix it.",
                  ["owner contact", "tracker", "access list", "confirmation"],
                  "Create a private local report folder and address the report to the system owner.",
                  "Disclosure starts with the owner and the timeline, not the write-up.",
                  "owasp"
                )
              ),
              s(
                "timelines",
                "Timelines",
                note(
                  "The agreed dates for acknowledgement, fix work and retest.",
                  "Timelines make follow-up possible without repeated chasing.",
                  ["report date", "acknowledgement", "fix target", "retest date"],
                  "Put four dates in your local report template and fill them for one synthetic finding.",
                  "A timeline without a retest date leaves closure undefined.",
                  "owasp"
                )
              ),
              s(
                "retest-and-closure",
                "Retest and closure",
                note(
                  "The final run that confirms a fix and records whether the finding can close.",
                  "Closure needs the same scenario and settings that produced the original result.",
                  ["original scenario", "fixed config", "retest result", "closure note"],
                  "Rerun one fixed local scenario and write a closure note with the original evidence attached.",
                  "A fix that changes the scenario changes the test; keep the original case frozen.",
                  "owasp"
                )
              ),
            ],
            note(
              "The channel, dates and retest that carry a finding to closure.",
              "Responsible disclosure is a workflow, not a single message.",
              "Address a local report, set four dates and schedule one retest.",
              "Public trackers expose evidence before a fix; choose the narrowest channel first.",
              "owasp"
            )
          ),
        ],
      },
      {
        title: "Practitioner evidence and governance",
        outcome: "Package the plan, finding and retest into evidence for hiring conversations and governance reviews.",
        topics: [
          t(
            "portfolio-artefacts",
            "Portfolio artefacts",
            [
              s(
                "test-plan",
                "Test plan",
                note(
                  "The document that states scope, assets, actors, input surfaces and stop conditions.",
                  "A test plan shows that you can bound work before running it.",
                  ["scope", "actor list", "surface list", "stop rule"],
                  "Publish a redacted local test plan with synthetic target names.",
                  "A plan with real customer names is not a portfolio piece; redact before sharing.",
                  "rmf"
                )
              ),
              s(
                "findings-report",
                "Findings report",
                note(
                  "The write-up containing reproduction, evidence, impact and proposed repair.",
                  "A report demonstrates judgement, not just a list of interesting outputs.",
                  ["reproduction", "evidence", "impact", "repair"],
                  "Write one local findings report from a saved scenario run.",
                  "A portfolio artefact should let a reviewer check the method from the evidence.",
                  "owasp"
                )
              ),
              s(
                "retest-note",
                "Retest note",
                note(
                  "The record that compares the original result with the fixed result.",
                  "Retest evidence shows whether a repair changed the same case.",
                  ["original result", "fix applied", "retest result", "closure"],
                  "Add a retest section to one local report using the original scenario file.",
                  "A before-and-after pair is stronger evidence than a single polished demo.",
                  "owasp"
                )
              ),
            ],
            note(
              "The plan, report and retest note that show a complete piece of work.",
              "Evidence artefacts let a reviewer check your method as well as your result.",
              "Assemble one redacted local test plan and one before-and-after report.",
              "Show the rejected false positives too; they explain your scoring decisions.",
              "owasp", "rmf"
            )
          ),
          t(
            "governance-mapping",
            "Governance mapping",
            [
              s(
                "owasp-llm-top-10",
                "OWASP LLM Top 10",
                note(
                  "The OWASP GenAI Security Project's list of major large language model risks.",
                  "Mapping a finding to a shared risk list helps teams compare results.",
                  ["risk category", "finding link", "mapping rationale", "review date"],
                  "Map one local finding to a category on the OWASP LLM Top 10 page and record why.",
                  "A category mapping is communication, not proof; keep the original evidence attached.",
                  "owasp"
                )
              ),
              s(
                "mitre-atlas",
                "MITRE ATLAS",
                note(
                  "MITRE's knowledge base of adversarial tactics and techniques for AI systems.",
                  "ATLAS helps describe a test sequence in language security teams already use.",
                  ["tactic", "technique", "scenario link", "mapping note"],
                  "Map one local multi-turn scenario to a tactic and technique on MITRE ATLAS.",
                  "Framework mapping is a translation step; keep the original finding attached.",
                  "atlas"
                )
              ),
              s(
                "nist-ai-rmf",
                "NIST AI RMF",
                note(
                  "The NIST AI Risk Management Framework used to organise AI risk work.",
                  "The framework gives findings a route into governance decisions.",
                  ["govern function", "risk owner", "finding link", "action"],
                  "Assign one local finding to a function in the NIST AI RMF and name the owner.",
                  "A framework label helps prioritisation only when an owner and action travel with it.",
                  "rmf"
                )
              ),
            ],
            note(
              "The shared frameworks used to communicate findings beyond the test team.",
              "Mapping connects evidence to decisions without replacing the evidence.",
              "Map one local finding to OWASP, MITRE ATLAS and NIST AI RMF.",
              "Map the behaviour you observed, not the tool you used; the same tool can serve many tactics.",
              "owasp", "atlas", "rmf"
            )
          ),
          t(
            "interview-and-case-study-prep",
            "Interview and case-study prep",
            [
              s(
                "explaining-trade-offs",
                "Explaining trade-offs",
                note(
                  "A short explanation of why one repair was chosen over another.",
                  "Trade-offs show whether you understand impact, cost and side effects.",
                  ["chosen fix", "alternative", "side effect", "decision"],
                  "Write a short local case note comparing a prompt fix with an output-validation fix.",
                  "A fix that moves failures elsewhere is still a trade-off, not a success story.",
                  "owasp"
                )
              ),
              s(
                "scoping-a-test",
                "Scoping a test",
                note(
                  "The spoken version of your scope, targets, exclusions and stop rule.",
                  "Interviewers can tell whether you test responsibly from how you describe scope.",
                  ["owner", "target", "exclusion", "stop condition"],
                  "Practise a two-minute local scope summary using your own test plan.",
                  "Case-study prep is clearer when scope, trade-off and residual risk use one consistent story.",
                  "rmf"
                )
              ),
              s(
                "explaining-residual-risk",
                "Explaining residual risk",
                note(
                  "The risk that remains after a fix, stated with evidence.",
                  "Residual risk shows honesty about what a retest did and did not prove.",
                  ["fixed case", "remaining gap", "evidence", "next step"],
                  "Add a residual-risk paragraph to one local retest note.",
                  "Claiming a system is safe after one passing case overstates what the test can show.",
                  "rmf"
                )
              ),
            ],
            note(
              "The explanations that turn local test work into a defensible case study.",
              "Interview evidence should show scope, trade-offs and remaining risk.",
              "Practise a local scope summary and write one trade-off and residual-risk paragraph.",
              "Start with permission and exclusions; technical detail before scope sounds reckless.",
              "owasp", "rmf"
            )
          ),
        ],
      },
    ],
  },
};
