# React UI - GitHub Actions Setup Guide

Quick reference for setting up and deploying React UI with GitHub Actions CI/CD.

## Quick Start (15 minutes)

### Step 1: Create GitHub Repository

```bash
cd /path/to/fincore-ui-application

# Initialize Git
git init
git add .
git commit -m "Initial commit: React UI with GitHub Actions"

# Add remote
git remote add origin https://github.com/YOUR_ORG/fincore-ui-application.git
git branch -M main
git push -u origin main
```

### Step 2: Create GCP Service Account

```bash
export PROJECT_ID="your-gcp-project-id"

# Create service account
gcloud iam service-accounts create github-actions-sa \
  --display-name="GitHub Actions Service Account"

# Grant Cloud Run and storage permissions
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:github-actions-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/run.admin"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:github-actions-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/storage.admin"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:github-actions-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountUser"
```

### Step 3: Setup Workload Identity Federation

```bash
export PROJECT_ID="your-gcp-project-id"
export PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format='value(projectNumber)')
export GITHUB_ORG="your-github-org"  # or username

# Create workload identity pool
gcloud iam workload-identity-pools create "github-pool" \
  --project=$PROJECT_ID \
  --location=global \
  --display-name="GitHub Pool"

# Create OIDC provider
gcloud iam workload-identity-pools providers create-oidc "github-provider" \
  --project=$PROJECT_ID \
  --location=global \
  --workload-identity-pool="github-pool" \
  --display-name="GitHub Provider" \
  --attribute-mapping="google.subject=assertion.sub,attribute.actor=assertion.actor,attribute.repository=assertion.repository,attribute.repository_owner=assertion.repository_owner" \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-condition="assertion.repository_owner == '$GITHUB_ORG'"

# Setup service account impersonation
gcloud iam service-accounts add-iam-policy-binding \
  "github-actions-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --project=$PROJECT_ID \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/$PROJECT_NUMBER/locations/global/workloadIdentityPools/github-pool/attribute.repository/$GITHUB_ORG/fincore-ui-application"

# Get WIF provider resource name
echo "WIF_PROVIDER=projects/$PROJECT_NUMBER/locations/global/workloadIdentityPools/github-pool/providers/github-provider"
```

### Step 4: Add GitHub Secrets

Go to: **GitHub Repository → Settings → Secrets and variables → Actions**

Add these secrets:

```
GCP_PROJECT_ID = your-gcp-project-id

WIF_PROVIDER = projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/github-pool/providers/github-provider

WIF_SERVICE_ACCOUNT = github-actions-sa@your-gcp-project-id.iam.gserviceaccount.com

CLOUD_RUN_SERVICE_NAME = fincore-npe-frontend

CLOUD_RUN_REGION = europe-west2

CLOUD_RUN_SERVICE_ACCOUNT = github-actions-sa@your-gcp-project-id.iam.gserviceaccount.com

API_BASE_URL = https://your-api-url.run.app

SLACK_WEBHOOK_URL = (optional) https://hooks.slack.com/services/YOUR/WEBHOOK
```

### Step 5: Deploy

Push code to main branch:

```bash
git push origin main
```

Watch deployment in GitHub Actions tab!

---

## Workflow Configuration

### Environment-Specific Secrets

For **Staging** environment, add:
```
CLOUD_RUN_SERVICE_NAME_STAGING = fincore-staging-frontend
CLOUD_RUN_REGION_STAGING = europe-west2
```

### Automatic Triggers

| Workflow | Trigger | Runs |
|----------|---------|------|
| `deploy-frontend.yml` | Push to `main` or `develop` | Build, Test, Deploy |
| `pr-validation.yml` | Pull Request | Build, Test (no deploy) |
| `manual-deploy.yml` | Workflow Dispatch | Deploy to staging/prod |

### Manual Deployment

Trigger from **Actions → Manual Deployment → Run workflow**

Choose:
- Environment: `staging` or `production`
- Image tag: (leave empty for `latest`)

---

## Environment Variables for React App

Create `.env` file locally (not committed):

```env
REACT_APP_API_BASE_URL=http://localhost:8080
REACT_APP_ENV=development
REACT_APP_LOG_LEVEL=debug
```

GitHub Actions automatically injects production values from secrets.

---

## NPM Scripts Required

Ensure `package.json` includes:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "lint": "eslint src --ext .ts,.tsx",
    "type-check": "tsc --noEmit",
    "test": "vitest",
    "preview": "vite preview"
  }
}
```

---

## Monitoring Deployments

### GitHub Actions Dashboard

1. Go to **Actions** tab
2. Select workflow run
3. View job logs
4. Check deployment status

### Cloud Run Console

```bash
# List deployments
gcloud run revisions list --service=fincore-npe-frontend

# View logs
gcloud run logs read fincore-npe-frontend --limit=50

# Get service URL
gcloud run services describe fincore-npe-frontend --format='value(status.url)'
```

### Health Check

```bash
SERVICE_URL=$(gcloud run services describe fincore-npe-frontend \
  --format='value(status.url)')

curl -s $SERVICE_URL
```

---

## Troubleshooting

### Authentication Failed

```bash
# Verify WIF configuration
gcloud iam workload-identity-pools providers describe github-provider \
  --project=$PROJECT_ID \
  --location=global \
  --workload-identity-pool="github-pool"

# Check service account bindings
gcloud iam service-accounts get-iam-policy \
  "github-actions-sa@$PROJECT_ID.iam.gserviceaccount.com"
```

### Build Failed

Check GitHub Actions logs for:
- `npm ci` errors → missing dependencies
- `npm run build` errors → TypeScript/build issues
- `npm run lint` errors → code style issues

### Deployment Timeout

```bash
# Check Cloud Run service status
gcloud run services describe fincore-npe-frontend --region=europe-west2

# Check recent revisions
gcloud run revisions list --service=fincore-npe-frontend --limit=5
```

### Container Registry Issues

```bash
# Verify authentication
gcloud auth configure-docker gcr.io

# Check image
gcloud container images list
gcloud container images describe gcr.io/$PROJECT_ID/fincore-frontend:latest
```

---

## Security Checklist

- [x] Using Workload Identity Federation (no long-lived keys)
- [x] Service account has minimal permissions
- [x] Secrets stored in GitHub, not in code
- [x] Docker runs as non-root user
- [x] Health checks configured
- [x] HTTPS enforced on Cloud Run
- [x] Audit logs enabled

---

## Cost Optimization

| Component | Cost | Notes |
|-----------|------|-------|
| Cloud Run | Free tier | 2M requests/month free |
| Container Registry | Free tier | 1GB/month free |
| GitHub Actions | Free | 2000 minutes/month free |
| Logs Storage | ~$0.50/GB | 7-day retention in prod |

**Monthly Estimated:** $5-10 for production

---

## Best Practices

### 1. Git Workflow

```bash
# Feature development
git checkout -b feature/my-feature
# Make changes
git commit -m "Feature: description"
git push origin feature/my-feature
# Create Pull Request on GitHub

# Merge to main after review
# GitHub Actions automatically deploys!
```

### 2. Version Management

Tag releases:
```bash
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0
```

### 3. Rollback Strategy

```bash
# View revisions
gcloud run revisions list --service=fincore-npe-frontend

# Rollback to previous
gcloud run deploy fincore-npe-frontend \
  --revision=fincore-npe-frontend-00005 \
  --traffic=100
```

---

## Next Steps

1. ✅ Complete GitHub Actions setup above
2. ✅ Push code to main branch
3. ✅ Verify deployment in Actions tab
4. ✅ Test deployed application
5. ✅ Configure alerts/notifications
6. ✅ Monitor costs and performance

---

## Related Documentation

- [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) - Full development plan
- [GITHUB_ACTIONS_SETUP.md](./GITHUB_ACTIONS_SETUP.md) - Detailed setup guide
- [DOCKERFILE_GUIDE.md](./DOCKERFILE_GUIDE.md) - Docker optimization

---

**Last Updated:** December 16, 2025  
**Status:** Ready for Implementation
