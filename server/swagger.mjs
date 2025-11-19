import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

/**
 * Base Swagger/OpenAPI specification used to generate the API documentation.
 *
 * @constant
 * @type {object}
 * @property {string} openapi - OpenAPI version.
 * @property {object} info - Metadata about the API.
 * @property {string} info.title - Title displayed in Swagger UI.
 * @property {string} info.version - Version of your API documentation.
 */
const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Skydar Swagger Documentation',
    version: '1.0.0',
  },
};

/**
 * Options passed to swagger-jsdoc.
 *
 * @constant
 * @type {object}
 * @property {object} swaggerDefinition - The base OpenAPI spec.
 * @property {string[]} apis - Glob pattern for files containing JSDoc @swagger blocks.
 */
const options = {
  swaggerDefinition,
  apis: ['./routers/*.mjs'],
};

/**
 * Generated Swagger/OpenAPI specification object.
 *
 * This spec is consumed by swagger-ui-express to render the API documentation.
 *
 * @constant
 * @type {object}
 */
export const swaggerSpec = swaggerJsdoc(options);

/**
 * Swagger UI middleware.
 *
 * Used like:
 * app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
 *
 * @see https://www.npmjs.com/package/swagger-ui-express
 */
export { swaggerUi };
