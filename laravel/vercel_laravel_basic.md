### Prerequisites
- A Laravel 12 project set up locally.
- A Vercel account (free tier works for basic deployments).
- Git installed, and your project in a Git repository (e.g., on GitHub).
- Composer installed for dependency management.
- Optional: Vercel CLI for local deployment testing.

Vercel supports PHP via serverless functions, making it suitable for Laravel deployments. The process involves configuring your project to route requests through an entry point compatible with Vercel's serverless architecture. Note that Vercel is serverless, so persistent storage like databases must be handled externally (e.g., via Supabase, AWS RDS, or PlanetScale). Sessions and caching are adjusted to use non-file drivers.

### Step 1: Prepare Your Laravel Project
- Ensure your Laravel 12 project is ready. If starting fresh, install it via Composer:
  ```
  composer create-project laravel/laravel your-project-name
  ```
- Generate an application key if not already done:
  ```
  php artisan key:generate
  ```
  Copy the `APP_KEY` from your `.env` file—you'll need it later.
- If your project uses frontend assets (e.g., Vite), build them:
  ```
  npm install
  npm run build
  ```

### Step 2: Create the Vercel Entry Point
- In the root of your project, create a new directory named `api`.
- Inside `api`, create a file named `index.php` with the following content:
  ```
  <?php
  // Forward Vercel requests to Laravel's public/index.php
  require __DIR__ . '/../public/index.php';
  ```
This acts as the serverless entry point, routing all requests to Laravel's standard index file.

### Step 3: Ignore Vendor Directory
- In the project root, create a file named `.vercelignore`.
- Add the following line:
  ```
  /vendor
  ```
Vercel will install Composer dependencies automatically during deployment, so exclude the local vendor folder to speed up uploads.

### Step 4: Configure Vercel Settings
- In the project root, create a file named `vercel.json` with the following content (adjust placeholders like `APP_URL` and `APP_KEY`):
```
{
    "version": 2,
    "framework": null,
    "functions": {
        "api/index.php": { "runtime": "vercel-php@0.7.4" }
    },
    "routes": [
    {
      "src": "/build/(.*)",
      "dest": "/build/$1"
    },
    {
      "src": "/backend/(.*)",
      "dest": "/backend/$1"
    },
    {
      "src": "/upload/(.*)",
      "dest": "/upload/$1"
    },
    {
      "src": "/(.*)",
      "dest": "/api/index.php"
    }
    ],
    "env": {
        "APP_ENV": "production",
        "APP_DEBUG": "true",
        "APP_URL": "https://mozdalif-laravel-inventory-manageme.vercel.app/",
        "ASSET_URL": "https://mozdalif-laravel-inventory-manageme.vercel.app/",
        "APP_KEY": "base64:Ozvit5lumGmvb+NGSR7Cy+ln1otVpFy7aKGg9mufiLE=",
        "APP_CONFIG_CACHE": "/tmp/config.php",
        "APP_EVENTS_CACHE": "/tmp/events.php",
        "APP_PACKAGES_CACHE": "/tmp/packages.php",
        "APP_ROUTES_CACHE": "/tmp/routes.php",
        "APP_SERVICES_CACHE": "/tmp/services.php",
        "VIEW_COMPILED_PATH": "/tmp",
        "CACHE_DRIVER": "array",
        "LOG_CHANNEL": "stderr",
        "SESSION_DRIVER": "cookie",
        "DB_CONNECTION": "pgsql",
        "DB_HOST": "asdfasdf",
        "DB_PORT": "12411",
        "DB_DATABASE": "asdfasdf",
        "DB_USERNAME": "asdfasdf",
        "DB_PASSWORD": "asdfasdfasdf"
    },
    "outputDirectory": "public"
}
```
- This configures the PHP runtime, routes all traffic to the entry point, and sets environment variables for serverless compatibility (e.g., using `/tmp` for caches since file writes are ephemeral).
- If using a database, add your connection details (e.g., `DB_CONNECTION`, `DB_HOST`) to the `env` section or Vercel's dashboard for security.
- For projects with built assets, add a route like `{ "src": "/build/(.*)", "dest": "/public/build/$1" }` to the `routes` array.


### Add TrusProxy

without it form submissions will not work

File: bootstrap/app.php
```php
<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Spatie\Permission\Middleware\RoleMiddleware;
use Spatie\Permission\Middleware\PermissionMiddleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->alias([
            'role' => \Spatie\Permission\Middleware\RoleMiddleware::class,
            'permission' => \Spatie\Permission\Middleware\PermissionMiddleware::class,
              
        ]);

        $middleware->trustProxies(at: '**', headers:
            Request::HEADER_X_FORWARDED_FOR |
            Request::HEADER_X_FORWARDED_HOST |
            Request::HEADER_X_FORWARDED_PORT |
            Request::HEADER_X_FORWARDED_PROTO |
            Request::HEADER_X_FORWARDED_AWS_ELB
        );
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();
```


also force "httts" like below 

File: app/Providers/AppServiceProvider.php
```php
<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        \Illuminate\Support\Facades\URL::forceScheme('https');
    }
}
```




### Step 5: Deploy via Git Integration (Recommended for Production)
- Push your project to a Git repository (e.g., GitHub).
- Log in to your Vercel dashboard (vercel.com).
- Click "Add New" > "Project" > Import your Git repository.
- In the deployment settings:
  - Framework Preset: Select "Other".
  - Build Command: Leave blank or set to `npm run build` if using frontend assets.
  - Output Directory: Set to `public`.
  - Install Command: Set to `composer install --optimize-autoloader --no-dev` if needed.
  - Add environment variables (e.g., `APP_KEY`, database creds) via the "Environment Variables" section—do not commit sensitive keys to `vercel.json`.
- Click "Deploy". Vercel will build and deploy automatically on future Git pushes.

### Step 6: Deploy via Vercel CLI (For Testing)
- Install the Vercel CLI: `npm i -g vercel`.
- Run `vercel login` to authenticate.
- From your project root, run `vercel` and follow prompts (scope, project name, etc.).
- If errors occur (e.g., empty output directory), go to your Vercel project settings > "Build & Development Settings", set "Output Directory" to `public`, and redeploy with `vercel --prod`.

## After Deploy take domain given by vercel and update 

`"APP_URL": "https://mozdalif-laravel-inventory-manageme.vercel.app/", "ASSET_URL": "https://mozdalif-laravel-inventory-manageme.vercel.app/"` in vercel.json then push to main so new redeploy will have exact domain name

### Step 7: Troubleshooting Common Issues
- **Missing APP_KEY Error**: Ensure `APP_KEY` is set in `vercel.json` or Vercel's env vars.
- **Build Failures**: Set Node.js version to 18.x in project settings if npm errors occur.
- **Content Security Policy Issues**: Add `<meta http-equiv="Content-Security-Policy" content="upgrade-insecure-requests">` to your Blade layout's `<head>` if mixed content errors arise.
- **Database Connection**: Use an external service; update `.env` or Vercel env vars accordingly.
- **Logs**: Check Vercel's real-time logs in the dashboard for errors.
- If using queues or scheduled tasks, consider Vercel's cron jobs or external workers.

Once deployed, visit the provided Vercel URL to access your app. For custom domains, add them in Vercel's "Domains" settings. This setup is free for low-traffic sites, with scaling via Vercel's paid tiers.
