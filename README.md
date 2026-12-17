# ThreadCraft Studio

ThreadCraft is a browser-based apparel customization studio. Accounts, saved designs, favorites, design history, upload metadata, and error reports are stored in MySQL. Uploaded image bytes are kept in private server-side storage, not browser storage. PHP sessions keep authentication state on the server.

## Requirements

- PHP 8.0 or newer with `pdo_mysql`, `fileinfo`, and `mbstring`
- MySQL or MariaDB
- A web server with PHP support and URL rewriting, or PHP's development server

## Database setup

1. Start MySQL/MariaDB and open phpMyAdmin.
2. Create a database named `design_app_db` using `utf8mb4` (or use another name and set `DB_NAME`).
3. Select the database, open **Import**, choose `data/thread_craft_db.sql`, and run the import.
4. Configure the database connection through environment variables. Defaults for local development are:

   - `DB_HOST=127.0.0.1`
   - `DB_PORT=3306`
   - `DB_NAME=design_app_db`
   - `DB_USER=root`
   - `DB_PASSWORD=` (empty)

The database user needs normal `SELECT`, `INSERT`, `UPDATE`, and `DELETE` access to the application database. Do not place database credentials in browser code.

## Run locally

Start Apache and MySQL in XAMPP (or another PHP-enabled Apache setup), then serve the project from its document root or a virtual host. Enable `mod_rewrite` and allow the project `.htaccess`. `studio.php` is the PHP homepage; Apache rewrites `/index.php` and `/index.html` to it, keeping existing links working. Open the configured local HTTP URL; do not use `file://`.

When the project is in an XAMPP subfolder such as `C:\xampp\htdocs\ThreadCraft`, open `http://localhost/ThreadCraft/`. API requests and protected-page redirects support this subfolder deployment.

The default upload directory is `.threadcraft-data/uploads`, which is blocked from direct web access. For deployment, set `THREADCRAFT_UPLOAD_DIR` to a private directory outside the web root and make it writable by PHP. Configure PHP with `upload_max_filesize=3M` and `post_max_size=4M`; the application enforces a 2 MB image limit and accepts valid JPG/PNG files only.

## Accounts and security

- Register through **Register**, then log in. Passwords are stored with PHP `password_hash`; login failures use a generic message.
- The session cookie is HTTP-only, SameSite Strict, and contains only a session identifier. The server expires sessions after 30 minutes without activity.
- `customer.php`, saved-design/favorite routes, and private upload routes require a valid session. Data queries are scoped to the signed-in user and use prepared PDO statements.
- Custom design text is rendered as text, not executable markup. Password inputs remain masked.
- For deployment, serve the site over HTTPS. The session cookie's Secure flag is enabled automatically when PHP detects HTTPS.

## Error reporting

API, authentication, upload, and rendering errors are recorded in the MySQL `error_logs` table with a timestamp, user (when available), status, category, and reason. If MySQL itself is unavailable, the application reports a readable HTTP error and writes the fallback diagnostic to the PHP/server error log.

## phpMyAdmin backup and restore

### Backup

1. Open phpMyAdmin and select `design_app_db`.
2. Choose **Export**.
3. Select **Quick** and **SQL**, then click **Export**.
4. Store the downloaded `.sql` backup securely outside the public web root. Include the private `.threadcraft-data/uploads` directory separately if image uploads must also be restorable.

### Restore

1. Create or select the target database in phpMyAdmin (use `utf8mb4`).
2. Choose **Import**, select the backup `.sql` file, and run the import.
3. Restore the matching private uploads directory to the configured upload path, preserving its user-id subdirectories.
4. Verify the PHP database settings and test login, saved designs, and private images.
