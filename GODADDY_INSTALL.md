# SEA Website — GoDaddy cPanel Deployment Guide

## Package Files
- **`SEA_GoDaddy_Deploy_Package.zip`** — Complete build (`dist/`), ready to extract directly into GoDaddy `public_html/`. Includes:
  - `index.html`, `sea-logo.png`, `hero-banner.jpg`, favicon/assets
  - `.htaccess` (Apache SPA routing + `/api/` pass-through + security headers)
  - `api/` (`index.php`, `db.php`, `config.sample.php`, `.htaccess`)
- **`database/schema.sql`** — MySQL schema to import into **phpMyAdmin** (11 tables).

---

## GoDaddy cPanel Setup Steps

### 1. Create MySQL Database & User (cPanel → Manage My Databases)
1. Create a database (e.g. `seaportal` → GoDaddy creates `l6i0udmicog4_seaportal`).
2. Create a database user (e.g. `seaadmin` → GoDaddy creates `l6i0udmicog4_seaadmin`) and password.
3. Add User to Database with **ALL PRIVILEGES**.

### 2. Import Tables (cPanel → phpMyAdmin)
1. Click your new database (`l6i0udmicog4_seaportal`) on the left.
2. Click **Import** → upload `database/schema.sql` → click **Import / Go**.

### 3. Upload & Extract Website + API (cPanel → File Manager)
1. Open **Settings** (top-right) and enable **Show Hidden Files (dotfiles)**.
2. Open `public_html/`, upload **`SEA_GoDaddy_Deploy_Package.zip`**, and click **Extract**.

### 4. Configure Database Credentials (`public_html/api/config.php`)
1. Open `public_html/api/`, copy **`config.sample.php`** as **`config.php`**, and edit:
   ```php
   return [
     'db_host' => 'localhost',
     'db_name' => 'l6i0udmicog4_seaportal',
     'db_user' => 'l6i0udmicog4_seaadmin',
     'db_pass' => 'YOUR_DB_PASSWORD',
     'from_email' => 'seaorgind@gmail.com',
     'from_name' => 'Software Employees Association (SEA)',
   ];
   ```

### 5. Verify & Connect `seaorg.in`
1. Test `http://88v.12c.mytemp.website/api/health` — it should return `{"ok":true,"configured":true,"service":"SEA GoDaddy PHP/MySQL API"}`.
2. In GoDaddy Hosting Dashboard, click **Connect a Domain** → **`seaorg.in`** and activate **SSL** so `https://seaorg.in/` loads cleanly.

---

## Auto-Deployment Pipeline (No More Manual Zip Uploads)

Both options below preserve `public_html/api/config.php` on GoDaddy automatically.

### Option A: GitHub Actions CI/CD (Auto-Deploy on Every `git push`)
1. Initialize Git (`git init`), push this project to a private GitHub repository (`main` branch).
2. In your GitHub repo → **Settings → Secrets and variables → Actions**, add:
   - `GODADDY_FTP_SERVER`: `118.139.181.4` *(or `ftp.seaorg.in`)*
   - `GODADDY_FTP_USERNAME`: `l6i0udmicog4` *(from cPanel → FTP Accounts)*
   - `GODADDY_FTP_PASSWORD`: your cPanel / FTP password
3. Every `git push` to `main` (or manual click of **Run workflow**) runs `.github/workflows/deploy-godaddy.yml`: builds `dist/` and syncs it directly into `/public_html/`.

### Option B: 1-Command Local Auto-Deploy (`npm run deploy:godaddy`)
1. Copy `.env.deploy.example` to `.env.deploy` (git-ignored) and fill in your GoDaddy FTP credentials.
2. Run **`npm.cmd run deploy:godaddy`** — it builds `dist/` and uploads all files via FTPS directly into `/public_html/` cleanly.
