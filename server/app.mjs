import express from 'express';
import compression from 'compression';

const app = express();
const PORT = 4000;

app.use(compression());

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;