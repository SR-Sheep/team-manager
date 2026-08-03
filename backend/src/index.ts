import app from './app.js';
import { initializeDatabase } from './database/schema.js';

const PORT = process.env.PORT || 3001;

// 데이터베이스 초기화
initializeDatabase();

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
