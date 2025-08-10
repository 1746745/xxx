const { app } = require('@azure/functions');

app.http('corsHandler', {
  methods: ['OPTIONS'],
  authLevel: 'anonymous',
  route: 'shapes/{*restOfPath}',
  handler: async (request, context) => {
    context.log('Processing CORS preflight request');

    return {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400'
      }
    };
  }
});