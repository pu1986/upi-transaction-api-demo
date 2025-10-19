import React, { useState } from 'react';
import axios from 'axios';

// Backend base URL
const BACKEND_URL = 'http://localhost:4000';

export default function App() {
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('password');
  const [token, setToken] = useState(null);
  const [payer, setPayer] = useState('alice@bank');
  const [payee, setPayee] = useState('bob@bank');
  const [amount, setAmount] = useState(10);
  const [txId, setTxId] = useState(null);
  const [status, setStatus] = useState(null);

  async function login() {
    try {
      const r = await axios.post(`${BACKEND_URL}/auth/login`, { email, password });
      setToken(r.data.accessToken);
      alert('Logged in successfully');
    } catch (err) {
      console.error(err);
      alert('Login failed: ' + err.response?.data?.message || err.message);
    }
  }

  async function initiate() {
    if (!token) { alert('Please login first'); return; }

    try {
      const idempotency_key = crypto.randomUUID();
      const payload = { idempotency_key, payer_vpa: payer, payee_vpa: payee, amount };
      const r = await axios.post(`${BACKEND_URL}/api/v1/upi/transactions`, payload, {
        headers: { Authorization: 'Bearer ' + token }
      });
      setTxId(r.data.transaction_id);
      setStatus(r.data.status);
    } catch (err) {
      console.error(err);
      alert('Transaction failed: ' + err.response?.data?.message || err.message);
    }
  }

  async function check() {
    if (!txId) { alert('No transaction initiated'); return; }

    try {
      const r = await axios.get(`${BACKEND_URL}/api/v1/upi/transactions/${txId}`, {
        headers: { Authorization: 'Bearer ' + token }
      });
      setStatus(r.data.status);
    } catch (err) {
      console.error(err);
      alert('Check status failed: ' + err.response?.data?.message || err.message);
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>UPI Starter</h1>

      <div style={{ marginBottom: 10 }}>
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
        <input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" type="password" />
        <button onClick={login}>Login</button>
      </div>

      <div style={{ marginBottom: 10 }}>
        <input value={payer} onChange={e => setPayer(e.target.value)} placeholder="Payer VPA" />
        <input value={payee} onChange={e => setPayee(e.target.value)} placeholder="Payee VPA" />
        <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount" />
        <button onClick={initiate}>Initiate Payment</button>
      </div>

      <div>
        <button onClick={check}>Check Status</button>
        <div>Status: {status}</div>
      </div>

      <hr />
      <Admin token={token} />
    </div>
  );
}

function Admin({ token }) {
  const [reports, setReports] = React.useState([]);

  const fetchReports = async () => {
    if (!token) { alert('Please login first'); return; }

    try {
      const r = await axios.get(`${BACKEND_URL}/api/v1/admin/reports`, {
        headers: { Authorization: 'Bearer ' + token }
      });
      setReports(r.data);
    } catch (err) {
      console.error(err);
      alert('Fetch reports failed: ' + err.response?.data?.message || err.message);
    }
  };

  return (
    <div style={{ marginTop: 20 }}>
      <h2>Admin</h2>
      <button onClick={fetchReports}>Refresh Reports</button>
      <pre>{JSON.stringify(reports, null, 2)}</pre>
    </div>
  );
}
