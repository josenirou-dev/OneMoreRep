import 'dotenv/config';
import app, { connectDatabase } from './app.js';

const port = Number(process.env.PORT ?? 3000);

try {
  await connectDatabase();
  app.listen(port, '0.0.0.0', () => {
    console.log(`API lista en http://localhost:${port}`);
  });
} catch (error) {
  console.error('No se pudo iniciar el backend:', error);
  process.exitCode = 1;
}
