export type ToolApprovalMode = 'user-approval' | 'auto';

export interface ToolApprovalConfig {
  applyPatch: ToolApprovalMode;
}

export type StopCondition = (stepCount: number) => boolean;

/** Bounded-loop guard: stops once the step budget is exhausted. */
export function isStepCount(maxSteps: number): StopCondition {
  return (stepCount: number) => stepCount >= maxSteps;
}

export interface QaTool {
  name: string;
  description: string;
  requiresApproval?: boolean;
  run: (input: string) => Promise<string>;
}

export interface AgentRunResult {
  stepsExecuted: number;
  stoppedByStepCap: boolean;
  transcript: string[];
  patchApplied: boolean;
}

type ApprovalFn = (toolName: string, input: string) => Promise<boolean>;

/**
 * Minimal ToolLoopAgent pattern: executes tool calls in a loop bounded by
 * `stopWhen`, and gates write tools (applyPatch) behind `toolApproval`.
 * In live mode the model is Google Gemini (@google/genai); the loop and
 * approval mechanics are identical to the offline mock runner.
 */
export class ToolLoopAgent {
  readonly stopWhen: StopCondition;
  readonly toolApproval: ToolApprovalConfig;
  private readonly tools: Map<string, QaTool>;
  private readonly approve: ApprovalFn;

  constructor(opts: {
    tools: QaTool[];
    stopWhen: StopCondition;
    toolApproval: ToolApprovalConfig;
    approve: ApprovalFn;
  }) {
    this.tools = new Map(opts.tools.map((t) => [t.name, t]));
    this.stopWhen = opts.stopWhen;
    this.toolApproval = opts.toolApproval;
    this.approve = opts.approve;
  }

  async run(plan: { tool: string; input: string }[]): Promise<AgentRunResult> {
    const transcript: string[] = [];
    let steps = 0;
    let patchApplied = false;

    for (const call of plan) {
      if (this.stopWhen(steps)) {
        transcript.push(`STOP: step cap reached (${steps} steps) — loop halted`);
        break;
      }
      const tool = this.tools.get(call.tool);
      steps += 1;
      if (!tool) {
        transcript.push(`step ${steps}: unknown tool "${call.tool}" — skipped`);
        continue;
      }
      if (tool.requiresApproval && this.toolApproval.applyPatch === 'user-approval') {
        const approved = await this.approve(tool.name, call.input);
        transcript.push(
          `step ${steps}: ${tool.name} requires approval → ${approved ? 'APPROVED by user' : 'REJECTED by user'}`,
        );
        if (!approved) continue;
      }
      const output = await tool.run(call.input);
      if (tool.name === 'applyPatch') patchApplied = true;
      transcript.push(`step ${steps}: ${tool.name} → ${output}`);
    }

    return { stepsExecuted: steps, stoppedByStepCap: this.stopWhen(steps), transcript, patchApplied };
  }
}

export function mockQaTools(): QaTool[] {
  return [
    {
      name: 'browser_snapshot',
      description: 'Playwright MCP accessibility snapshot (@playwright/mcp)',
      run: async () =>
        'a11y tree: banner>heading "Home", button "Submit" (no label), img[src=""]',
    },
    {
      name: 'auditPerformance',
      description: 'chrome-devtools-mcp LCP/INP + network waterfall + console errors',
      run: async () => 'LCP 2.8s (poor), INP 240ms, 3 console errors, waterfall: main.js 180KB',
    },
    {
      name: 'inspectComponent',
      description: 'Local lab6-qa-server: inspect a workspace file',
      run: async (input) => `inspected ${input || 'src/App.tsx'} (paths guarded, no traversal)`,
    },
    {
      name: 'auditAccessibility',
      description: 'Local lab6-qa-server: label/div/src/center checks',
      run: async () =>
        'findings: clickable-div x1, empty-src x1, missing-label x1',
    },
    {
      name: 'applyPatch',
      description: 'Apply a proposed patch — HUMAN-IN-THE-LOOP gated',
      requiresApproval: true,
      run: async (input) => `patch applied: ${input || 'a11y fixes'}`,
    },
  ];
}
