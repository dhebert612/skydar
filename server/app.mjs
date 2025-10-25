import express from 'express';
import compression from 'compression';
import planetsRouter from './routers/planets.mjs';

const app = express();
const PORT = 3000;

app.use(compression());

app.use(planetsRouter);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;