#!/usr/bin/env bash
set -e

# =============================================================================
# Automated Build & Deploy Script for SEA on AWS S3 & CloudFront (Linux / macOS)
# =============================================================================

BUCKET_NAME=${1:-"sea-community-portal-prod"}
DISTRIBUTION_ID=${2:-""}

echo "========================================================="
echo "🚀 Deploying SEA Portal to AWS S3 & CloudFront Serverless"
echo "========================================================="

echo -e "\n📦 Step 1: Building production bundle..."
npm run build

if ! command -v aws &> /dev/null; then
    echo -e "\n⚠️  AWS CLI not found. Artifacts ready in dist/ folder."
    exit 0
fi

echo -e "\n☁️  Step 2: Uploading immutable assets with 1-year cache..."
aws s3 sync dist/assets "s3://${BUCKET_NAME}/assets" --cache-control "public, max-age=31536000, immutable"

echo -e "\n📄 Step 3: Uploading index.html and root items with no-cache..."
aws s3 sync dist/ "s3://${BUCKET_NAME}/" --exclude "assets/*" --cache-control "no-cache, no-store, must-revalidate" --delete

if [ -n "$DISTRIBUTION_ID" ]; then
    echo -e "\n🔄 Step 4: Invalidating CloudFront edge cache..."
    aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/*"
    echo -e "✅ Cache invalidation triggered!"
fi

echo -e "\n🎉 SEA Deployment Complete!"
