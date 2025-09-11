const fastify = require('fastify')({ logger: true });
const fastifyStatic = require('@fastify/static')
const path = require('path');

// Serve static files from the public directory
fastify.register(fastifyStatic, {
  root: path.join(__dirname, 'public'),
  prefix: '/', // optional: default '/'
  decorateReply: false
});

// Route 1: /api - sends JSON response
fastify.get('/api/data', async (request, reply) => {
  return {
    message: 'Hello from the API!',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  };
});

// Route 2: /health - sends HTML response
fastify.get('/health', async (request, reply) => {
  const html = `
    <html>
      <head>
        <title>Health Check</title>
      </head>
      <body>
        <h1>Server Status: OK</h1>
        <p>The server is running properly.</p>
        <p>Current time: ${new Date().toISOString()}</p>
      </body>
    </html>
  `;
  reply.type('text/html').send(html);
});

// Export for Vercel serverless
module.exports = async (req, res) => {
  await fastify.ready();
  fastify.server.emit('request', req, res);
};