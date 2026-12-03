'use strict';
const byId = id => document.getElementById(id);
byId('prompt-form').addEventListener('submit', event => {
  event.preventDefault();
  byId('built-prompt').textContent = `Task and learning goal: ${byId('goal').value.trim()}\n\nEnvironment and constraints: ${byId('context').value.trim()}\n\nEvidence to provide: ${byId('evidence').value.trim()}\n\nMy responsibilities: ${byId('ownership').value.trim()}\n\nIdentify missing information and assumptions. Distinguish suggestions from verified facts. If evidence contradicts an answer, revise it. Do not claim to have run tests or read documentation unless you actually did.`;
  byId('prompt-result').hidden = false;
  byId('copy-status').textContent = '';
});
byId('copy-prompt').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(byId('built-prompt').textContent); byId('copy-status').textContent = 'Prompt copied.'; }
  catch { byId('copy-status').textContent = 'Copy is unavailable here. Select the prompt text and copy it manually.'; }
});
const cases = {
  single: {xs:[7], target:7, expected:[0]},
  last: {xs:[1,3,5], target:5, expected:[2]},
  empty: {xs:[], target:1, expected:[-1]},
  missing: {xs:[1,3,5], target:4, expected:[-1]},
  duplicates: {xs:[2,2,2], target:2, expected:[0,1,2]}
};
function traceSearch(xs, target, repaired = false) {
  let lo = 0, hi = xs.length - 1;
  const trace = [`Start: lo=${lo}, hi=${hi}`];
  while (repaired ? lo <= hi : lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    trace.push(`Inspect: lo=${lo}, hi=${hi}, mid=${mid}, xs[mid]=${xs[mid]}`);
    if (xs[mid] === target) return {result:mid, trace};
    if (xs[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  trace.push(`Stop: lo=${lo}, hi=${hi}; return -1`);
  return {result:-1, trace};
}
byId('run-case').addEventListener('click', () => {
  const test = cases[byId('test-case').value];
  const flawed = traceSearch(test.xs, test.target);
  const repaired = traceSearch(test.xs, test.target, true);
  const passed = test.expected.includes(flawed.result);
  byId('trace-result').textContent = `${flawed.trace.join('\n')}\n\nActual: ${flawed.result}\nExpected: ${test.expected.join(' or ')}\n${passed ? 'PASS for this case. This does not establish all cases.' : 'FAIL: the final candidate is skipped.'}\nWith the <= repair: ${repaired.result}`;
});
const answers = [1,2,0,1,2];
const explanations = [
  'Check official provenance and the exact API before installing. A plausible name or a second model’s agreement is not independent evidence.',
  'One passing input supports only that observation. Test boundaries and reason about the loop; testing alone does not prove asymptotic complexity.',
  'Use a synthetic reproduction and an approved tool. Asking a chatbot to keep a secret does not establish permission or data protection.',
  'Aggregate accuracy can hide unequal harms. Removing explicit group labels does not eliminate proxy signals or biased labels. Examine affected people and alternatives.',
  'Evaluate the same contract, tests, and sources before and after revision. Clarity is useful, but polish and prompt length do not establish truth.'
];
byId('quiz-form').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  let score = 0;
  answers.forEach((answer, i) => {
    const correct = Number(data.get(`q${i}`)) === answer;
    score += Number(correct);
    byId(`feedback-${i}`).textContent = `${correct ? 'Correct.' : 'Reconsider.'} ${explanations[i]}`;
  });
  byId('quiz-score').textContent = `${score} of ${answers.length} correct. Read the feedback, then explain one decision in your own words.`;
});
byId('quiz-form').addEventListener('reset', () => {
  answers.forEach((_, i) => byId(`feedback-${i}`).textContent = '');
  byId('quiz-score').textContent = '';
});
byId('print-page').addEventListener('click', () => {
  const states = [...document.querySelectorAll('details')].map(item => [item, item.open]);
  states.forEach(([item]) => item.open = true);
  const restore = () => states.forEach(([item, open]) => item.open = open);
  window.addEventListener('afterprint', restore, {once:true});
  window.print();
});
