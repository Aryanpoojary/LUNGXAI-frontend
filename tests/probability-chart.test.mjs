import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: fileURLToPath(new URL('../vite.config.js', import.meta.url)),
  server: { middlewareMode: true },
  appType: 'custom',
});

after(async () => {
  await vite.close();
});

test('renders all 15 disease probabilities in descending order and highlights the prediction', async () => {
  const [{ ProbabilityChart }, labels] = await Promise.all([
    vite.ssrLoadModule('/src/components/prediction/ProbabilityChart.jsx'),
    vite.ssrLoadModule('/src/constants/diseaseLabels.ts'),
  ]);
  const predictedDisease = labels.DISEASE_LABELS[7];
  const probabilities = [
    { label: labels.DISEASE_LABELS[0], probability: 0.1 },
    { label: predictedDisease, probability: 0.9 },
    { label: labels.DISEASE_LABELS[14], probability: 0.15 },
  ];
  const expectedLabels = labels.DISEASE_LABELS
    .map((label) => ({
      label,
      probability: probabilities.find((item) => item.label === label)?.probability ?? 0,
    }))
    .sort((a, b) => b.probability - a.probability)
    .map(({ label }) => (label === predictedDisease ? `${label} · Predicted` : label));

  const html = renderToStaticMarkup(
    React.createElement(ProbabilityChart, {
      probabilities,
      predictedDisease,
    }),
  );
  const renderedLabels = Array.from(
    html.matchAll(/<li[^>]*data-testid="probability-row-\d+"[^>]*>[\s\S]*?<span class="w-36 shrink-0 font-medium">([^<]+)/g),
    (match) => match[1],
  );

  assert.equal((html.match(/data-testid="probability-row-\d+"/g) ?? []).length, 15);
  assert.deepEqual(renderedLabels, expectedLabels);
  assert.equal(renderedLabels.filter((label) => label.includes('· Predicted')).length, 1);
});
