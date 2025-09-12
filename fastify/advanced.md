put all vitejs compiled files to /public folder,  also put /uploads folder in /public, then use below vercel.json config, 

vercel.json
```json
{
  "version": 2,
  "builds": [
    {
      "src": "public/**",
      "use": "@vercel/static"
    },
    {
      "src": "vercel-entry.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/assets/(.*)",
      "dest": "/public/assets/$1"
    },
    {
      "src": "/(.+\\.(js|css|map|ico|svg|png|jpg|jpeg|gif|woff|woff2|ttf|eot))",
      "dest": "/public/$1"
    },
    {
      "src": "/api/(.*)",
      "dest": "/vercel-entry.js"
    },
    {
      "src": "/(.*)",
      "dest": "/public/index.html"
    }
  ],
  "env": {
    "NODE_ENV": "production",
    "NODE_PATH": "./src"
  }
}

```


vercel-entry.js

```js
// vercel-entry.js
require('module-alias/register')
const buildApp = require('./src/app')
const { DB_URI } = require('./src/config/environment')

let app

async function getApp() {
  if (!app) {
    // For Vercel, disable rate limiting to avoid issues with serverless
    app = buildApp(DB_URI, false, { disableRateLimit: true })
    await app.connectDB()
    await app.ready()
  }
  return app
}

// Export for Vercel serverless
module.exports = async (req, res) => {
  const fastifyApp = await getApp()
  fastifyApp.server.emit('request', req, res)
}

```
