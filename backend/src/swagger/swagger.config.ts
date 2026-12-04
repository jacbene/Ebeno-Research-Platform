import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Ebeno Research Platform API',
      version: '2.5.0',
      description: 'API publique pour les projets, documents, transcriptions, codage, bibliographie, sondages, terrain et relecture.',
    },
    servers: [{ url: '/api', description: 'API courante' }],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      responses: {
        Unauthorized: { description: 'Authentification requise' },
        Forbidden: { description: 'Accès non autorisé' },
      },
    },
    security: [{ BearerAuth: [] }],
    paths: {
      '/health': {
        get: {
          tags: ['Santé'],
          summary: 'Vérifier l’état de l’API',
          security: [],
          responses: { '200': { description: 'API opérationnelle' } },
        },
      },
      '/auth/login': {
        post: {
          tags: ['Authentification'],
          summary: 'Se connecter',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string', format: 'password' },
                  },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Authentification réussie' },
            '401': { $ref: '#/components/responses/Unauthorized' },
          },
        },
      },
      '/projects': {
        get: {
          tags: ['Projets'],
          summary: 'Lister les projets accessibles',
          responses: {
            '200': { description: 'Liste des projets' },
            '401': { $ref: '#/components/responses/Unauthorized' },
          },
        },
      },
      '/bibliography/project/{projectId}': {
        get: {
          tags: ['Bibliographie'],
          summary: 'Lister les références d’un projet',
          parameters: [{ name: 'projectId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Références du projet' },
            '403': { $ref: '#/components/responses/Forbidden' },
          },
        },
      },
      '/surveys/project/{projectId}': {
        get: {
          tags: ['Sondages'],
          summary: 'Lister les sondages d’un projet',
          parameters: [{ name: 'projectId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Sondages du projet' },
            '403': { $ref: '#/components/responses/Forbidden' },
          },
        },
      },
    },
  },
  apis: [],
};

const swaggerSpec = swaggerJsdoc(options);

const swaggerUiOptions = {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Ebeno API Documentation',
  swaggerOptions: {
    persistAuthorization: true,
    docExpansion: 'list',
    filter: true,
    displayRequestDuration: true,
  },
};

export { swaggerSpec, swaggerUiOptions };
