import express from 'express';
import rateLimit from 'express-rate-limit';

const app = express();
app.use(express.json());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests. Please try again later.'
});

app.use('/api/', limiter);

app.post('/api/calculate', (req, res) => {
  // validate inputs server-side
  res.json({ ok: true });
});

app.listen(3000, () => console.log('Server running'));