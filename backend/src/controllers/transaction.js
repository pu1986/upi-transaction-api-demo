// backend/src/controllers/transaction.js
const db = require('../models');
const { Transaction, Outbox, Audit } = db;
const { v4: uuidv4 } = require('uuid');
const kafka = require('../services/kafka');

const initiate = async (req, res) => {
  const { idempotency_key, payer_vpa, payee_vpa, amount, metadata } = req.body;
  if (!idempotency_key || !payer_vpa || !payee_vpa || !amount) return res.status(400).json({ error: 'missing' });

  // idempotency check
  const existing = await Transaction.findOne({ where: { idempotency_key } });
  if (existing) return res.json({ transaction_id: existing.id, status: existing.status, message: 'idempotent' });

  const tx = await Transaction.create({
    idempotency_key, payer_vpa, payee_vpa, amount, status: 'PENDING', metadata
  });

  await Audit.create({ transaction_id: tx.id, event_type: 'CREATED', payload: tx.toJSON() });

  // publish to kafka for worker processing
  await kafka.producerSend('transactions', { transactionId: tx.id });

  return res.status(202).json({ transaction_id: tx.id, status: tx.status });
};

const status = async (req, res) => {
  const tx = await Transaction.findByPk(req.params.id);
  if (!tx) return res.status(404).json({ error: 'not found' });
  return res.json({ transaction_id: tx.id, status: tx.status, attempts: tx.attempts, last_error: tx.last_error });
};

const callback = async (req, res) => {
  // simple signature check (demo): x-callback-sign header equals env secret
  if (req.get('x-callback-sign') !== process.env.CALLBACK_SECRET) return res.status(401).json({ error: 'invalid signature' });
  const { id } = req.params;
  const { status, gateway_ref } = req.body;
  const tx = await Transaction.findByPk(id);
  if (!tx) return res.status(404).json({ error: 'not found' });
  tx.status = status;
  tx.gateway_ref = gateway_ref;
  await tx.save();
  await Audit.create({ transaction_id: tx.id, event_type: 'CALLBACK', payload: req.body });
  return res.json({ ok: true });
};

module.exports = { initiate, status, callback };
