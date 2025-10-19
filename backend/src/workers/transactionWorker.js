// backend/src/workers/transactionWorker.js
const db = require('../models');
const { Transaction, Audit } = db;
const kafka = require('../services/kafka');
const axios = require('axios');

// simple mock gateway call - can be replaced with real NPCI integration
async function callGateway(tx) {
  // random behavior simulated by external mock endpoint
  const res = await axios.post(process.env.MOCK_GATEWAY_URL || 'http://mock-gateway:5000/process', { transactionId: tx.id, amount: tx.amount }, { timeout: 8000 });
  return res.data;
}

const processMessage = async ({ topic, partition, message }) => {
  const payload = JSON.parse(message.value.toString());
  const txId = payload.transactionId;
  console.log('Worker got tx', txId);
  const tx = await Transaction.findByPk(txId);
  if (!tx) return;
  try {
    tx.attempts = tx.attempts + 1;
    tx.status = 'PROCESSING';
    await tx.save();
    await Audit.create({ transaction_id: tx.id, event_type: 'PROCESSING', payload: { attempts: tx.attempts } });

    const gw = await callGateway(tx);
    if (gw && gw.status === 'OK') {
      tx.status = 'SUCCESS';
      tx.gateway_ref = gw.ref;
      await tx.save();
      await Audit.create({ transaction_id: tx.id, event_type: 'SUCCESS', payload: gw });
    } else {
      throw new Error('gateway failure');
    }
  } catch (err) {
    console.error('processing error', err.message);
    tx.last_error = err.message;
    if (tx.attempts >= 3) {
      tx.status = 'FAILED';
      await tx.save();
      await Audit.create({ transaction_id: tx.id, event_type: 'FAILED', payload: { error: err.message } });
    } else {
      tx.status = 'RETRYING';
      await tx.save();
      await Audit.create({ transaction_id: tx.id, event_type: 'RETRY', payload: { attempts: tx.attempts } });
      // re-publish after backoff handled by external retry or scheduler (simplified here)
      setTimeout(async ()=> { await kafka.producerSend('transactions', { transactionId: tx.id }); }, Math.pow(4, tx.attempts)*1000);
    }
  }
};

module.exports = { run: async ()=> { await kafka.connectConsumer('transactions', processMessage); } };
