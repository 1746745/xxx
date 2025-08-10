const { app } = require('@azure/functions');
const storage = require('./memoryStorage');

app.http('loadShapes', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'shapes/{canvasId?}',
  handler: async (request, context) => {
    context.log('Processing load shapes request');

    try {
      const canvasId = request.params.canvasId;

      if (canvasId) {
        // 特定のキャンバスIDの図形を取得
        try {
          const { resource: document } = await storage.load(canvasId);

          return {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*',
              'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
              'Access-Control-Allow-Headers': 'Content-Type'
            },
            jsonBody: {
              canvasId: document.canvasId,
              shapes: document.shapes || [],
              timestamp: document.timestamp,
              shapesCount: (document.shapes || []).length
            }
          };

        } catch (itemError) {
          if (itemError.code === 404) {
            return {
              status: 404,
              headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
              },
              jsonBody: { 
                error: 'Canvas not found',
                canvasId: canvasId 
              }
            };
          }
          throw itemError;
        }

      } else {
        // すべてのキャンバスのリストを取得
        const { resources: documents } = await storage.loadAll();
        const canvases = documents.map(doc => ({
          canvasId: doc.canvasId,
          timestamp: doc.timestamp,
          shapesCount: (doc.shapes || []).length
        })).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        return {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
          },
          jsonBody: {
            canvases: canvases,
            count: canvases.length
          }
        };
      }

    } catch (error) {
      context.log('Error loading shapes:', error);
      
      return {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        },
        jsonBody: { 
          error: 'Failed to load shapes',
          details: error.message 
        }
      };
    }
  }
});