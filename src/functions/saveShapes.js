const { app } = require('@azure/functions');
const { v4: uuidv4 } = require('uuid');
const storage = require('./memoryStorage');

app.http('saveShapes', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'shapes',
  handler: async (request, context) => {
    context.log('Processing save shapes request');

    try {
      const body = await request.json();
      const { shapes, canvasId } = body;

      if (!shapes || !Array.isArray(shapes)) {
        return {
          status: 400,
          jsonBody: { error: 'Invalid shapes data' }
        };
      }

      // 図形データを保存
      const id = canvasId || uuidv4();
      const document = {
        id: id,
        canvasId: id,
        shapes: shapes,
        timestamp: new Date().toISOString(),
        version: 1
      };

      const { resource: savedDocument } = await storage.save(id, document);

      return {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type'
        },
        jsonBody: {
          success: true,
          canvasId: savedDocument.canvasId,
          shapesCount: shapes.length,
          timestamp: savedDocument.timestamp
        }
      };

    } catch (error) {
      context.log('Error saving shapes:', error);
      
      return {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        },
        jsonBody: { 
          error: 'Failed to save shapes',
          details: error.message 
        }
      };
    }
  }
});