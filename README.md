# Sarlalsa Auto — Auto Parts Catalogue

Sarlalsa Auto is a Laravel web application for browsing an automotive parts catalogue and managing its products and categories. The public catalogue is organized by brand and product category; authenticated administrators manage catalogue records through a protected back office.

## Purpose

The application provides a searchable, browsable presentation of auto parts and a central administration workflow for maintaining catalogue data. The implementation includes product information such as brand, part number, category, image, price, stock, and active status. The repository does not implement checkout, payment, or order management.

## Implemented features

- Public landing page and catalogue routes, including optional brand filtering and product detail pages.
- Product and category administration behind authentication and admin middleware.
- Product fields for brand, part number, GDB/OEM references, category, description, image, price, stock, and active status.
- Category relationship and active/in-stock query scopes.
- Laravel authentication, email verification, password reset, and profile management routes from the installed Breeze scaffolding.
- Product image URL handling for bundled `public/images/...` files and the Laravel public storage disk.
- Console import commands for the JSON catalogue and an OMTECHT Excel workbook (`app:import-catalog` and `app:import-omtecht-catalog`). The Excel importer supports preflight before writing; consult `php artisan help app:import-omtecht-catalog` for its options.

There is no implemented cart, checkout, payment gateway, or order workflow in the inspected routes and application code.

## Technology stack

| Area | Technologies verified in the repository |
| --- | --- |
| Backend | PHP `^8.3`, Laravel `^13.17`, Eloquent ORM, Laravel Sanctum, Inertia Laravel |
| Frontend | React `^18.2`, Inertia React `^2`, Vite `^8`, Tailwind CSS, Headless UI, GSAP |
| Database | SQLite by default; Laravel configuration also supports MySQL and other configured Laravel drivers |
| Storage | Laravel filesystem; AWS S3 Flysystem adapter is installed, and local public storage is used by product image handling |
| Development and tests | Composer, npm, PHPUnit/Pest packages, Laravel Pint |

## Architecture and repository layout

This is a Laravel monolith: Laravel routes/controllers and Eloquent models provide application behavior, while selected public pages are rendered with Inertia and React. The admin catalogue screens use Blade templates.

```text
app/
  Console/Commands/       Catalogue import commands
  Http/Controllers/       Public catalogue, admin CRUD, auth, profile
  Http/Middleware/        Admin access guard and Inertia integration
  Models/                 User, Product, Category
  Services/Omtecht/       Workbook reader and catalogue importer
 database/
  migrations/             Schema history
  seeders/                Admin/category seeders and data seeder
 resources/
  js/Pages/                Inertia React pages
  js/Components/           Shared React UI components
  views/admin/             Blade administration screens
  css/                     Application styles
 routes/                   Web, auth, and console routes
 public/                   Vite entry assets and public catalogue images
 tests/                    Feature and unit tests
```

## Requirements

- PHP 8.3 or later, with the PHP extensions required by Laravel and the selected database driver.
- Composer.
- Node.js and npm.

## Installation and local development

From the project root:

```bash
composer run setup
composer run dev
```

The `setup` Composer script installs PHP dependencies, creates `.env` from `.env.example` when needed, generates an application key, runs migrations, installs npm packages, and builds frontend assets. The `dev` script invokes the repository's Laravel development command, which starts the local app and frontend development process.

To run the pieces separately instead:

```bash
php artisan serve
npm run dev
```

For a production-style frontend asset build:

```bash
npm run build
```

Open the URL printed by `php artisan serve` (normally `http://127.0.0.1:8000`).

## Configuration and environment

Copy `.env.example` to `.env` if it was not created during setup, then set values for your local environment. Do not commit real credentials or application keys.

| Variable group | Purpose |
| --- | --- |
| `APP_NAME`, `APP_ENV`, `APP_KEY`, `APP_DEBUG`, `APP_URL` | Laravel application identity, encryption key, debug mode, and base URL |
| `DB_CONNECTION` and optional `DB_*` | Database driver and connection settings; the example uses SQLite |
| `SESSION_*`, `CACHE_*`, `QUEUE_CONNECTION`, `FILESYSTEM_DISK` | Laravel session, cache, queue, and file storage behavior |
| `MAIL_*` | Outbound mail transport, used by authentication features such as password reset and verification |
| `AWS_*` | Optional S3 filesystem configuration supported by the installed adapter |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Read by the `AdminUserSeeder` when that seeder is run |
| `VITE_APP_NAME` | Frontend build-time application label |

Use placeholders in local `.env` files, for example `DB_PASSWORD=<your-local-password>`. The repository's `.env.example` does not list the admin variables, so they must be added locally if using `AdminUserSeeder`.

## Database and catalogue data

The migrations create users, sessions, cache/jobs tables, categories, and products. Product rows have optional category association, references, image and description, plus price, stock, and active status.

The default database connection is SQLite. Ensure `database/database.sqlite` exists (the repository includes this path) and configure `DB_CONNECTION=sqlite` in `.env`. Then run:

```bash
php artisan migrate
php artisan db:seed
```

`DatabaseSeeder` invokes the admin user and category seeders. `ProductionDataSeeder` exists separately and is not called by `DatabaseSeeder`; inspect its contents before choosing to run it. For a fresh local database requiring migration and the default seeders, `php artisan migrate:fresh --seed` is available but deletes existing local tables.

To import the JSON catalogue, provide `public/images/products/catalog.json` and its referenced image files, then run:

```bash
php artisan app:import-catalog
```

The workbook importer takes a path and defaults to a preflight-only run. Review the report before adding `--execute`:

```bash
php artisan app:import-omtecht-catalog "/path/to/catalogue.xlsx"
php artisan app:import-omtecht-catalog "/path/to/catalogue.xlsx" --execute
```

For exact options, including reporting and image restoration, run `php artisan help app:import-omtecht-catalog`.

## Screenshots

Screenshots are not included in the inspected repository. Add captures at these paths when available:

- `docs/screenshots/homepage.png` — Sarlalsa Auto landing page
- `docs/screenshots/catalogue.png` — brand/category catalogue view
- `docs/screenshots/product-detail.png` — product detail page
- `docs/screenshots/admin-products.png` — product management screen

## Planned improvements

The items below are suggestions for future work, not claims about existing functionality:

- Add a documented test and quality-check workflow for contributors.
- Add screenshot assets and a deployment guide once a target hosting environment is selected.
- If the product roadmap calls for transactions, design and implement cart, order, and payment flows; these are not present in the current code.

## Author

**Chehd Lina Saadi** · [GitHub](https://github.com/saadi-chehd)
