/**
 * OPTIONAL large-language-model layer for the AI Shopping Assistant.
 *
 * HONEST SCOPE -- please read before changing this file.
 * -----------------------------------------------------
 * The LLM is used ONLY to rephrase the assistant's reply sentence in a warmer,
 * more conversational tone. It NEVER chooses products. The product shortlist is
 * always produced by the deterministic engine in `recommender.js` and is passed
 * to the model as read-only context.
 *
 * Why: a model that picks products can hallucinate items, prices and links that
 * do not exist in the catalogue. Grounding the selection in code removes that
 * entire class of failure.
 *
 * If no API key is present in the environment, `isConfigured()` returns null and
 * the caller falls back to the rule-based wording. The response then reports
 * `mode: "rule-based"` so the UI never claims an LLM was involved when it wasn't.
 *
 * This module reads ONLY the presence of credentials from process.env. It never
 * logs, returns or echoes a key value.
 *
 * Supported, in priority order:
 *   GEMINI_API_KEY  (or GOOGLE_API_KEY)  -> Google Gemini generateContent
 *   OPENAI_API_KEY                       -> OpenAI-compatible /chat/completions
 *                                           (honours OPENAI_BASE_URL + OPENAI_MODEL,
 *                                            so Groq/Together/OpenRouter/Ollama work too)
 */

'use strict';

const REQUEST_TIMEOUT_MS = 12000;

/**
 * Detects which provider, if any, is configured.
 * @returns {{provider:string, model:string}|null}
 */
function isConfigured() {
  if (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY) {
    return {
      provider: 'gemini',
      model: process.env.GEMINI_MODEL || 'gemini-2.0-flash'
    };
  }
  if (process.env.OPENAI_API_KEY) {
    return {
      provider: 'openai-compatible',
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini'
    };
  }
  return null;
}

const SYSTEM_PROMPT = [
  'You are the shopping assistant for "Sanskriti Fete", an Indian festive e-commerce store.',
  'You will be given a shopper message and a JSON list of products that have ALREADY been',
  'selected for them by the store search engine.',
  '',
  'Rules you must follow exactly:',
  '1. Write ONLY a short, warm reply of 1 to 3 sentences introducing those products.',
  '2. Never invent products, prices, discounts, links, delivery dates or stock figures.',
  '3. Only mention products that appear in the provided list.',
  '4. Prices are Indian Rupees. Write them as shown in the list.',
  '5. Do not use markdown, bullet points or headings. Plain sentences only.',
  '6. Do not claim to be a human. Do not ask for personal or payment details.',
  '7. This is a demo store: never promise a real transaction.'
].join('\n');

function buildUserPrompt(message, products, ruleBasedReply) {
  const slim = products.map((p) => ({
    name: p.name,
    category: p.category,
    price: p.price,
    rating: p.rating
  }));
  return [
    `Shopper said: ${JSON.stringify(String(message || ''))}`,
    '',
    `Products selected by the store search engine (this list is final):`,
    JSON.stringify(slim, null, 2),
    '',
    `A plain fallback reply would be: ${JSON.stringify(ruleBasedReply)}`,
    '',
    'Write a friendlier version of that reply. Follow all the rules.'
  ].join('\n');
}

async function fetchWithTimeout(url, init) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(model, message, products, ruleBasedReply) {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const res = await fetchWithTimeout(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': key
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [
        { role: 'user', parts: [{ text: buildUserPrompt(message, products, ruleBasedReply) }] }
      ],
      generationConfig: { temperature: 0.6, maxOutputTokens: 220 }
    })
  });

  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('').trim();
  return text || null;
}

async function callOpenAICompatible(model, message, products, ruleBasedReply) {
  const key = process.env.OPENAI_API_KEY;
  const base = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');

  const res = await fetchWithTimeout(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.6,
      max_tokens: 220,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: buildUserPrompt(message, products, ruleBasedReply) }
      ]
    })
  });

  if (!res.ok) throw new Error(`OpenAI-compatible HTTP ${res.status}`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content?.trim();
  return text || null;
}

/**
 * Rephrases `ruleBasedReply` using the configured provider.
 * Returns null on ANY problem so the caller can fall back silently.
 *
 * @returns {Promise<{text:string, provider:string, model:string}|null>}
 */
async function composeReply(message, products, ruleBasedReply) {
  const cfg = isConfigured();
  if (!cfg) return null;
  if (!Array.isArray(products) || !products.length) return null;

  try {
    const text =
      cfg.provider === 'gemini'
        ? await callGemini(cfg.model, message, products, ruleBasedReply)
        : await callOpenAICompatible(cfg.model, message, products, ruleBasedReply);

    if (!text) return null;
    return { text, provider: cfg.provider, model: cfg.model };
  } catch (err) {
    // Deliberately log only the error message, never headers or the key.
    console.warn('[assistant] LLM rephrase unavailable, using rule-based reply:', err.message);
    return null;
  }
}

module.exports = { isConfigured, composeReply };
