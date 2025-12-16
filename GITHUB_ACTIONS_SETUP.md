# GitHub Actions CI/CD Setup Guide

Complete guide to setting up GitHub Actions for automated React UI deployment to Google Cloud Run.

## Overview

This setup provides three GitHub Actions workflows:

1. **Deploy Frontend** (`deploy-frontend.yml`) - Automatic deployment on push to main
2. **PR Validation** (`pr-validation.yml`) - Code quality checks on pull requests
3. **Manual Deploy** (`manual-deploy.yml`) - Triggered deployment for staging/production

## Prerequisites

Before setting up GitHub Actions, you need:

### 1. Google Cloud Platform Setup

#### Create Service Accounts

```bash
# Set your project ID
export GCP_PROJECT_ID="your-gcp-project-id"

# Enable required APIs
gcloud services enable iam.googleapis.com
gcloud services enable containerregistry.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable iap.googleapis.com

# Create service account for GitHub Actions
gcloud iam service-accounts create github-actions-sa \
  --display-name="GitHub Actions Service Account"

# Grant necessary roles
gcloud projects add-iam-policy-binding $GCP_PROJECT_ID \
  --member="serviceAccount:github-actions-sa@$GCP_PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/run.admin"

gcloud projects add-iam-policy-binding $GCP_PROJECT_ID \
  --member="serviceAccount:github-actions-sa@$GCP_PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/storage.admin"

gcloud projects add-iam-policy-binding $GCP_PROJECT_ID \
  --member="serviceAccount:github-actions-sa@$GCP_PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountUser"
```

#### Setup Workload Identity Federation (Recommended - No Long-lived Keys)

```bash
# Enable Workload Identity Federation
gcloud services enable iap.googleapis.com
gcloud services enable sts.googleapis.com

# Create a Workload Identity Provider
gcloud iam workload-identity-pools create "github-pool" \
  --project=$GCP_PROJECT_ID \
  --location=global \
  --display-name="GitHub Pool"

# Get the Workload Identity Provider resource name
WIP_PROJECT_NUMBER=$(gcloud projects describe $GCP_PROJECT_ID --format='value(projectNumber)')
WIP_ID=$(gcloud iam workload-identity-pools describe "github-pool" \
  --project=$GCP_PROJECT_ID \
  --location=global \
  --format='value(name)')

echo "Workload Identity Provider: $WIP_ID"

# Create a Workload Identity Provider credential
gcloud iam workload-identity-pools providers create-oidc "github-provider" \
  --project=$GCP_PROJECT_ID \
  --location=global \
  --workload-identity-pool="github-pool" \
  --display-name="GitHub Provider" \
  --attribute-mapping="google.subject=assertion.sub,attribute.actor=assertion.actor,attribute.repository=assertion.repository,attribute.repository_owner=assertion.repository_owner,attribute.aud=assertion.aud" \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-condition="assertion.repository_owner == 'YOUR_GITHUB_ORG_OR_USER'"

# Create service account impersonation binding
gcloud iam service-accounts add-iam-policy-binding "github-actions-sa@$GCP_PROJECT_ID.iam.gserviceaccount.com" \
  --project=$GCP_PROJECT_ID \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/$WIP_PROJECT_NUMBER/locations/global/workloadIdentityPools/github-pool/attribute.repository/YOUR_GITHUB_ORG/fincore-ui-application"

# Get the full WIF provider resource
WIF_PROVIDER="projects/$WIP_PROJECT_NUMBER/locations/global/workloadIdentityPools/github-pool/providers/github-provider"
echo "WIF_PROVIDER: $WIF_PROVIDER"
```

### 2. GitHub Repository Setup

#### Add GitHub Secrets

Navigate to: **Settings → Secrets and variables → Actions**

Add the following secrets:

```
GCP_PROJECT_ID
  Value: your-gcp-project-id

WIF_PROVIDER (Workload Identity Federation)
  Value: projects/YOUR_PROJECT_NUMBER/locations/global/workloadIdentityPools/github-pool/providers/github-provider

WIF_SERVICE_ACCOUNT (Service Account Email)
  Value: github-actions-sa@your-gcp-project-id.iam.gserviceaccount.com

CLOUD_RUN_SERVICE_NAME
  Value: fincore-npe-frontend

CLOUD_RUN_SERVICE_NAME_STAGING (for manual deployment)
  Value: fincore-staging-frontend

CLOUD_RUN_REGION
  Value: europe-west2

CLOUD_RUN_REGION_STAGING (for manual deployment)
  Value: europe-west2

CLOUD_RUN_SERVICE_ACCOUNT
  Value: github-actions-sa@your-gcp-project-id.iam.gserviceaccount.com

API_BASE_URL
  Value: https://your-api-url.run.app

SLACK_WEBHOOK_URL (optional)
  Value: https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK
```

#### Create Cloud Run Service Account (if not exists)

```bash
# Create service account for Cloud Run
gcloud iam service-accounts create cloud-run-sa \
  --display-name="Cloud Run Service Account"

# Grant minimal permissions
gcloud projects add-iam-policy-binding $GCP_PROJECT_ID \
  --member="serviceAccount:cloud-run-sa@$GCP_PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/cloudsql.client"
```

## Workflow Descriptions

### 1. Deploy Frontend (`deploy-frontend.yml`)

**Triggers:** Push to `main` or `develop` branch

**Jobs:**
1. **build-and-test**: Runs on all branches
   - Install dependencies
   - Run linter (ESLint)
   - Type checking
   - Unit tests with coverage
   - Build application

2. **build-and-push**: On main push only
   - Build Docker image
   - Push to Google Container Registry

3. **deploy**: On main push only
   - Deploy to Cloud Run
   - Update environment variables

4. **test-deployment**: On main push only
   - Wait for service readiness
   - Health check
   - API connectivity check

5. **notify**: Send Slack notification

### 2. PR Validation (`pr-validation.yml`)

**Triggers:** Pull request to `main` or `develop`

**Jobs:**
- Linting and type checking
- Unit tests
- Docker build validation (no push)
- Bundle size check

### 3. Manual Deploy (`manual-deploy.yml`)

**Triggers:** Workflow dispatch (manual trigger)

**Inputs:**
- `environment`: Choose between staging or production
- `image_tag`: Specify Docker image tag (defaults to latest)

**Features:**
- Flexible environment selection
- Different configurations per environment
- Deployment summary report

## Deployment Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    Developer Push to Main                   │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
         ┌──────────────────────────────┐
         │    Build & Test (Node.js)    │
         │  - npm ci                    │
         │  - npm run lint              │
         │  - npm run test              │
         │  - npm run build             │
         └────────┬─────────────────────┘
                  │
         ┌────────▼─────────────────────┐
         │  Build Docker Image          │
         │  - Multi-stage build         │
         │  - Optimize for production   │
         └────────┬─────────────────────┘
                  │
         ┌────────▼─────────────────────┐
         │ Push to GCR                  │
         │ (Google Container Registry)  │
         └────────┬─────────────────────┘
                  │
         ┌────────▼─────────────────────┐
         │ Deploy to Cloud Run          │
         │ - Update service             │
         │ - Set env variables          │
         └────────┬─────────────────────┘
                  │
         ┌────────▼─────────────────────┐
         │ Test Deployment              │
         │ - Health check               │
         │ - API connectivity           │
         └────────┬─────────────────────┘
                  │
         ┌────────▼─────────────────────┐
         │ Slack Notification           │
         │ (if configured)              │
         └──────────────────────────────┘
```

## First Time Setup Checklist

- [ ] Create GitHub repository
- [ ] Clone repository locally
- [ ] Create GCP project
- [ ] Setup service accounts
- [ ] Configure Workload Identity Federation
- [ ] Add GitHub secrets
- [ ] Create Dockerfile (see next section)
- [ ] Create package.json with scripts
- [ ] Push code to main branch
- [ ] Verify workflow execution
- [ ] Check Cloud Run deployment

## Troubleshooting

### Authentication Errors

```bash
# Verify WIF configuration
gcloud iam workload-identity-pools providers describe github-provider \
  --project=$GCP_PROJECT_ID \
  --location=global \
  --workload-identity-pool="github-pool"

# Check service account permissions
gcloud projects get-iam-policy $GCP_PROJECT_ID \
  --flatten="bindings[].members" \
  --filter="bindings.members:github-actions-sa"
```

### Build Failures

Check the workflow logs in GitHub Actions tab:
1. Click on the failed workflow run
2. Check the "build-and-test" job logs
3. Look for npm, linter, or test errors

### Deployment Issues

```bash
# Check Cloud Run service status
gcloud run services describe fincore-npe-frontend \
  --region=europe-west2

# View recent logs
gcloud run logs read fincore-npe-frontend \
  --limit=50 \
  --region=europe-west2
```

### Image Push Issues

```bash
# Verify GCR authentication
gcloud auth configure-docker gcr.io

# Check image exists
gcloud container images list
```

## Environment Variables

### For React Application

Set these in GitHub Secrets > Environment Variables:

```
REACT_APP_API_BASE_URL
  Production: https://fincore-npe-api.run.app
  Staging: https://fincore-staging-api.run.app

REACT_APP_ENV
  Production: production
  Staging: staging

REACT_APP_LOG_LEVEL
  Production: error
  Staging: debug
```

## Security Best Practices

✅ **Using Workload Identity Federation:**
- No long-lived credentials stored
- Time-limited tokens from GitHub
- Automatic credential rotation
- Audit trail in Cloud Audit Logs

✅ **Least Privilege:**
- Service account with minimal roles
- Repository-specific access via attribute conditions
- Separate service accounts for staging/production

✅ **Secrets Management:**
- All sensitive values in GitHub Secrets
- Never commit credentials
- Rotate secrets regularly

## Monitoring & Alerts

### View Workflow Status

1. Go to GitHub repository
2. Click "Actions" tab
3. Select workflow run to see detailed logs

### View Deployment Status

```bash
# List recent deployments
gcloud run revisions list --service=fincore-npe-frontend

# View deployment traffic
gcloud run services describe fincore-npe-frontend \
  --format='get(status.traffic)'
```

## Rollback Procedure

If deployment fails:

1. GitHub Actions will show the failure
2. Previous Cloud Run revision is still active
3. Automatic rollback: Check "test-deployment" job

Manual rollback:

```bash
# List available revisions
gcloud run revisions list --service=fincore-npe-frontend

# Deploy specific revision
gcloud run deploy fincore-npe-frontend \
  --revision=fincore-npe-frontend-00001 \
  --region=europe-west2
```

## Next Steps

1. ✅ Complete this setup
2. ✅ Create Dockerfile (see DOCKERFILE_SETUP.md)
3. ✅ Create package.json with build scripts
4. ✅ Push code to GitHub main branch
5. ✅ Monitor first deployment in Actions tab
6. ✅ Test deployed application
7. ✅ Configure Slack notifications (optional)
8. ✅ Setup monitoring and alerts

## References

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Workload Identity Federation](https://cloud.google.com/docs/authentication/workload-identity-federation)
- [Cloud Run Deployment](https://cloud.google.com/run/docs/quickstarts/build-and-deploy)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)

---

**Last Updated:** December 16, 2025  
**Status:** Ready for Implementation
