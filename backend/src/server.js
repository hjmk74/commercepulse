import app from './app.js';
import { pingDatabase } from './config/db.js';

const port = Number(process.env.PORT || 5000);
try {
  await pingDatabase();
  console.log('MySQL connected');
} catch (error) {
  console.error('MySQL connection failed:', error.message);
  process.exit(1);
}
app.listen(port, () => console.log(`CommercePulse API listening on http://localhost:${port}`));
