import express from 'express';
import cors from 'cors';
import budgetRoutes from './routes/budget.routes.js';
import teamEventRoutes from './routes/teamEvent.routes.js';
import equipmentRoutes from './routes/equipment.routes.js';

const app = express();

// 미들웨어
app.use(cors());
app.use(express.json());

// 라우트
app.use('/api/budget', budgetRoutes);
app.use('/api/team-events', teamEventRoutes);
app.use('/api/equipment', equipmentRoutes);

// 헬스 체크
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 에러 핸들링
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

export default app;
