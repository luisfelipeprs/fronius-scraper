const express = require('express');
const { auth } = require('./src/auth');

const app = express();
app.use(express.json());

app.get('/health', (_, res) => {
  res.json({ status: 'ok' });
});

app.post('/login', async (req, res) => {
  const { userName, password } = req.body;

  if (!userName || !password) {
    return res.status(400).json({ error: 'userName e password são obrigatórios' });
  }

  try {
    const result = await auth(userName, password);
    res.json(result);
  } catch (err) {
    res.status(200).json({ success: false, error: err.message });
  }
});

const PORT = 8080;
app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});
