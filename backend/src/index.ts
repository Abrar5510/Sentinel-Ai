// Must be first: services read process.env when they are imported
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { realDataRouter } from './routes/realData';
import { initializeDatabase } from './db/init';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/api/real', realDataRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

async function start() {
  await initializeDatabase();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

start();