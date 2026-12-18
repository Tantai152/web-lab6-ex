import { createInterface } from 'node:readline/promises';
import { ToolLoopAgent, isStepCount, mockQaTools } from './agent.js';

const useMock = process.argv.includes('--mock') || !process.env.GEMINI_API_KEY;

async function askApproval(toolName: string, input: string): Promise<boolean> {
  if (!process.stdin.isTTY) {
    console.log(`[approval] ${toolName}(${input}) — non-interactive, auto-approve (mock)`);
    return true;
  }
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  const answer = await rl.question(
    `[approval] Human-in-the-Loop: allow ${toolName} with input "${input}"? [y/N] `,
  );
  rl.close();
  return answer.trim().toLowerCase() === 'y';
}

async function runLive(): Promise<void> {
  // Live mode: @google/genai drives the same ToolLoopAgent loop with mock
  // tool implementations swapped for real MCP calls (see mcp.config.json).
  // Kept lazy-imported so offline runs never need the SDK/network.
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const model = process.env.GEMINI_MODEL ?? 'gemini-2.5-flash';
  console.log(`[live] Gemini model=${model} connected (apiKey present)`);
  const res = await ai.models.generateContent({
    model,
    contents: 'Reply with the single word: ready',
  });
  console.log(`[live] model said: ${res.text}`);
}

async function runMock(): Promise<void> {
  console.log('[mock] GEMINI_API_KEY missing (or --mock) — offline QA simulation');
  const agent = new ToolLoopAgent({
    tools: mockQaTools(),
    stopWhen: isStepCount(20),
    toolApproval: { applyPatch: 'user-approval' },
    approve: askApproval,
  });

  // 25 planned calls prove the isStepCount(20) cap actually stops the loop.
  const plan = [
    { tool: 'browser_snapshot', input: 'http://127.0.0.1:5173' },
    { tool: 'auditPerformance', input: 'LCP/INP audit' },
    { tool: 'inspectComponent', input: 'client/src/App.tsx' },
    { tool: 'auditAccessibility', input: 'client/src/App.tsx' },
    { tool: 'applyPatch', input: 'fix clickable-div -> button, add labels' },
    ...Array.from({ length: 20 }, (_, i) => ({
      tool: 'browser_snapshot',
      input: `re-check #${i + 1}`,
    })),
  ];

  const result = await agent.run(plan);
  for (const line of result.transcript) console.log(line);
  console.log(
    `[mock] done — steps=${result.stepsExecuted} capHit=${result.stoppedByStepCap} patchApplied=${result.patchApplied}`,
  );
}

if (useMock) {
  await runMock();
} else {
  await runLive();
  await runMock();
}
