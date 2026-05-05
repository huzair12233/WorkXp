const PRICING: Record<string, { input: number; output: number }> = {
  'claude-sonnet-4-20250514':  { input: 3.00,  output: 15.00 },
  'claude-haiku-4-5-20251001': { input: 0.25,  output: 1.25  },
};

const MODEL_DISPLAY: Record<string, string> = {
  'claude-sonnet-4-20250514':  'claude-sonnet',
  'claude-haiku-4-5-20251001': 'claude-haiku',
};

export function logApiCall(model: string, inputTokens: number, outputTokens: number): void {
  const pricing = PRICING[model] ?? { input: 0, output: 0 };
  const cost = (inputTokens * pricing.input + outputTokens * pricing.output) / 1_000_000;
  const display = MODEL_DISPLAY[model] ?? model;
  console.log(`[COST] model=${display} | in=${inputTokens} | out=${outputTokens} | est=$${cost.toFixed(4)}`);
}
