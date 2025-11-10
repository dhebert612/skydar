import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Skydar Swagger Documentation',
    version: '1.0.0',
  },
};

const options = {
  swaggerDefinition,
  apis: ['./routers/*.mjs'],
};

export const swaggerSpec = swaggerJsdoc(options);
export { swaggerUi };
