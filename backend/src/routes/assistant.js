/**
 * AI Shopping Assistant API.
 *
 * Mounted at /api/assistant by backend/src/server.js
 *
 *   GET  /api/assistant/health  -> capability probe (no secrets returned)
 *   POST /api/assistant/chat    -> { message, history? } -> reply + products
 *
 * Catalogue resolution (see data/demoCatalog.js for the reasoning):
 *   1. MongoDB `Product` collection when connected AND non-empty.
 *   2. Bundled demo catalogue otherwise.
 */

'use strict';

const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { PRODUCTS: DEMO_PRODUCTS } = require('../data/demoCatalog');
const { recommend } = require('../services/recommender');
const llm = require('../services/llm');

const router = express.Router();

const MAX_MESSAGE_LENGTH = 500;
const RESULT_LIMIT = 4;

/** Normalises a Mongo document or demo object into one shape for the UI. */
function normalise(p) {
  return {
    id: p.id !== undefined ? p.id : String(p._id || ''),
    name: p.name,
    category: p.category || '',
    price: Number(p.price) || 0,
    originalPrice: Number(p.originalPrice) || Number(p.price) || 0,
    image: p.image || (Array.isArray(p.images) ? p.images[0] : '') || '',
    rating: Number(p.rating) || 0,
    reviews: Number(p.reviews) || 0,
    stock: Number(p.stock) || 0,
    description: p.description || ''
  };
}

/**
 * Returns { products, source }.
 * Never throws -- a database problem degrades to the demo catalogue.
 */
async function resolveCatalogue() {
  // readyState 1 === connected. Anything else means "do not wait on Mongo".
  if (mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      const docs = await Product.find({ isActive: true }).lean().maxTimeMS(3000);
      if (docs && docs.length) {
        return { products: docs.map(normalise), source: 'mongodb' };
      }
    } catch (err) {
      console.warn('[assistant] Mongo catalogue unavailable, using demo catalogue:', err.message);
    }
  }
  return { products: DEMO_PRODUCTS.map(normalise), source: 'demo-catalog' };
}

router.get('/health', (req, res) => {
  const cfg = llm.isConfigured();
  res.json({
    status: 'ok',
    // Reports only WHETHER a provider is configured, never the key itself.
    llmConfigured: Boolean(cfg),
    llmProvider: cfg ? cfg.provider : null,
    llmModel: cfg ? cfg.model : null,
    mongoConnected: Boolean(mongoose.connection && mongoose.connection.readyState === 1)
  });
});

router.post('/chat', async (req, res) => {
  try {
    const raw = req.body && req.body.message;
    if (typeof raw !== 'string' || !raw.trim()) {
      return res.status(400).json({ message: 'A non-empty "message" string is required.' });
    }

    const message = raw.trim().slice(0, MAX_MESSAGE_LENGTH);
    const { products: catalogue, source } = await resolveCatalogue();

    // Deterministic selection. This is what decides which products are shown.
    const result = recommend(message, catalogue, { limit: RESULT_LIMIT });

    // Optional cosmetic rephrase. Returns null when no key is configured.
    const rephrased = await llm.composeReply(message, result.products, result.reply);

    res.json({
      reply: rephrased ? rephrased.text : result.reply,
      products: result.products,
      // "llm-assisted" means: products chosen by rules, wording by the model.
      mode: rephrased ? 'llm-assisted' : 'rule-based',
      llm: rephrased
        ? { used: true, provider: rephrased.provider, model: rephrased.model, scope: 'reply-wording-only' }
        : { used: false, provider: null, model: null, scope: null },
      intent: {
        category: result.intent.category,
        occasion: result.intent.occasion,
        budget: result.intent.budget,
        sort: result.intent.sort
      },
      fallback: result.fallback,
      catalogSource: source
    });
  } catch (err) {
    console.error('[assistant] chat failed:', err);
    res.status(500).json({ message: 'Assistant is temporarily unavailable.' });
  }
});

module.exports = router;
