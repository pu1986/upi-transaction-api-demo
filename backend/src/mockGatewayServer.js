// backend/src/mockGatewayServer.js
const express = require('express');
const app = express();
app.use(express.json());
app.post('/process', (req, res) => {
  const r = Math.random();
  if (r < 0.65) return res.json({ status: 'OK', ref: 'gw_' + Math.floor(Math.random()*100000) });
  if (r < 0.9) return res.status(503).json({ status: 'TRANSIENT_ERROR' });
  return res.status(400).json({ status: 'REJECTED' });
});
app.listen(5000, ()=> console.log('Mock Gateway on 5000'));
