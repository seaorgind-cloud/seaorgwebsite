# AWS CloudFront Serverless Deployment Guide for SEA

This guide details how to deploy the **Software Employees Association (SEA)** website on AWS using **Amazon S3**, **AWS CloudFront (CDN)**, and optional **AWS Lambda / API Gateway** serverless functions.

---

## Architecture Overview

```
                      +-----------------------------+
                      |   SEA Users / Members Web   |
                      +--------------+--------------+
                                     |
                                     v
                      +-----------------------------+
                      |   AWS CloudFront CDN        |
                      |   - Global Edge Caching     |
                      |   - HTTPS Redirection       |
                      |   - SPA Error Fallback      |
                      +--------------+--------------+
                                     |
                                     v
                      +-----------------------------+
                      |   AWS S3 Bucket             |
                      |   - Private with OAC        |
                      |   - Static HTML, CSS, JS    |
                      |   - sea-logo.png assets     |
                      +-----------------------------+
```

---

## 1. Quick Deploy with AWS SAM / CloudFormation

We have provided a ready-to-run AWS SAM / CloudFormation template in `aws/template.yaml`.

```bash
# Deploy stack via AWS SAM
sam build -t aws/template.yaml
sam deploy --guided --stack-name sea-community-portal
```

This stack automatically provisions:
1. **Private S3 Bucket** encrypted with AES-256 and public ACLs blocked.
2. **CloudFront Origin Access Control (OAC)** for secure S3-to-CloudFront connection without exposing the bucket to the public internet.
3. **CloudFront Distribution** with HTTP/3 support and SPA custom error responses (`403` & `404` routed to `/index.html` with HTTP 200).
4. **AWS Lambda API** for OTP email verification and serverless backend extensions.

---

## 2. Deploying Frontend Updates

Whenever you make frontend changes or updates to events, news, and campaigns:

### On Windows (PowerShell):
```powershell
.\aws\deploy.ps1 -BucketName "YOUR_S3_BUCKET_NAME" -DistributionId "YOUR_CLOUDFRONT_DISTRIBUTION_ID"
```

### On Linux / macOS (Bash):
```bash
chmod +x aws/deploy.sh
./aws/deploy.sh "YOUR_S3_BUCKET_NAME" "YOUR_CLOUDFRONT_DISTRIBUTION_ID"
```

---

## 3. Cache Optimization Strategy

- **`dist/assets/*`**: Fingerprinted JS and CSS bundles are deployed with `Cache-Control: public, max-age=31536000, immutable`. Browsers and CloudFront edge nodes cache them permanently.
- **`dist/index.html` & `dist/sea-logo.png`**: Deployed with `Cache-Control: no-cache, no-store, must-revalidate`. When you deploy a new version, users instantly see the new content upon refreshing.

---

## 4. Meta Facebook Graph API Configuration

To enable automated posting to the official SEA Facebook Page:
1. Go to [Meta for Developers](https://developers.facebook.com/).
2. Create an App under **Business** type.
3. Add **Pages API** and request `pages_manage_posts` and `pages_read_engagement` permissions.
4. Generate a **Page Access Token**.
5. In the SEA Admin Console on the website:
   - Click **Admin Console** (or test switch to Admin).
   - Go to **Facebook Sync Log & API** tab.
   - Enter your **Facebook Page ID**, **Meta App ID**, and **Page Access Token**.
   - Save configuration. Newly published events will automatically post to Facebook.
