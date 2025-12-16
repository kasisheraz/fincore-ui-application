# GitHub Actions Complete Setup Summary

Complete GitHub Actions CI/CD setup for React UI → Google Cloud Run deployment.

## What's Been Created

### Workflow Files

1. **`.github/workflows/deploy-frontend.yml`**
   - Automatic deployment on push to main
   - 5 jobs: Build → Test → Docker Build → Deploy → Test
   - Slack notifications

2. **`.github/workflows/pr-validation.yml`**
   - Runs on pull requests
   - Linting, type-check, tests
   - Docker build validation

3. **`.github/workflows/manual-deploy.yml`**
   - Manual trigger for staging/production
   - Choose environment and image tag
   - Deployment summary report

### Configuration Files

1. **`Dockerfile`** - Multi-stage build
   - Stage 1: Build (Node 20)
   - Stage 2: Runtime (Node 20 + serve)
   - Non-root user for security
   - Health checks

2. **`.dockerignore`** - Optimized build
   - Excludes unnecessary files
   - Reduces image size
   - Faster builds

3. **`.gitignore`** - Standard Node/React setup

4. **`package.json`** - Dependencies and scripts
   - React, React Router, Zustand
   - Tailwind CSS, TypeScript
   - ESLint, Prettier, Vitest

### Documentation Files

1. **`GITHUB_ACTIONS_SETUP.md`** - Complete setup guide
   - GCP prerequisites
   - WIF configuration
   - Secret setup
   - Troubleshooting

2. **`CI_CD_QUICK_START.md`** - Quick reference
   - 15-minute quick start
   - Environment variables
   - Monitoring commands
   - Best practices

---

## Setup Checklist (30-45 minutes)

### Phase 1: GCP Setup (10-15 min)

- [ ] Create GCP project or use existing
- [ ] Enable required APIs:
  ```bash
  gcloud services enable iam.googleapis.com
  gcloud services enable iap.googleapis.com
  gcloud services enable run.googleapis.com
  gcloud services enable containerregistry.googleapis.com
  ```
- [ ] Create service account:
  ```bash
  gcloud iam service-accounts create github-actions-sa
  ```
- [ ] Grant roles to service account (3 roles)
- [ ] Create Workload Identity Pool
- [ ] Create OIDC Provider
- [ ] Setup service account impersonation

### Phase 2: GitHub Setup (5-10 min)

- [ ] Create GitHub repository
- [ ] Add 8 GitHub Secrets (see below)
- [ ] Update GitHub repository settings

### Phase 3: Code Setup (5-10 min)

- [ ] Push code to GitHub main branch
- [ ] Verify `.github/workflows/` files exist
- [ ] Verify `Dockerfile` exists
- [ ] Verify `package.json` exists

### Phase 4: First Deployment (10 min)

- [ ] Wait for Actions to complete
- [ ] Check deployment logs
- [ ] Test deployed application
- [ ] Verify Cloud Run service

---

## GitHub Secrets to Add

**Navigate to:** Repository → Settings → Secrets and variables → Actions

```
Secret Name: GCP_PROJECT_ID
Value: your-gcp-project-id
Example: my-fincore-project

Secret Name: WIF_PROVIDER
Value: projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/github-pool/providers/github-provider
Example: projects/123456789/locations/global/workloadIdentityPools/github-pool/providers/github-provider

Secret Name: WIF_SERVICE_ACCOUNT
Value: github-actions-sa@your-gcp-project-id.iam.gserviceaccount.com

Secret Name: CLOUD_RUN_SERVICE_NAME
Value: fincore-npe-frontend
(Name of Cloud Run service to deploy to)

Secret Name: CLOUD_RUN_REGION
Value: europe-west2
(GCP region for Cloud Run)

Secret Name: CLOUD_RUN_SERVICE_ACCOUNT
Value: github-actions-sa@your-gcp-project-id.iam.gserviceaccount.com

Secret Name: API_BASE_URL
Value: https://your-api-url.run.app
(URL of backend API)

Secret Name: SLACK_WEBHOOK_URL
Value: https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK
(Optional - for Slack notifications)
```

---

## Workflow Triggers

### Deploy Frontend (`deploy-frontend.yml`)

| Event | Trigger | Action |
|-------|---------|--------|
| Push to main | `git push origin main` | Build → Test → Deploy |
| Push to develop | `git push origin develop` | Build → Test (no deploy) |
| Pull Request | Create PR | Build → Test (no deploy) |

### Manual Deploy (`manual-deploy.yml`)

| Method | Steps |
|--------|-------|
| Via GitHub UI | Actions → Manual Deployment → Run workflow |
| Via CLI | `gh workflow run manual-deploy.yml` |

---

## Deployment Flow

```
Developer commits code
         ↓
      Push to GitHub
         ↓
GitHub Actions triggered
         ↓
Build & Test (Node.js)
    ✓ Install deps
    ✓ Lint code
    ✓ Type check
    ✓ Run tests
    ✓ Build app
         ↓
Build Docker Image
    ✓ Multi-stage
    ✓ Optimized
    ✓ Security hardened
         ↓
Push to Google Container Registry
    ✓ Authentication via WIF
    ✓ Image tagged
         ↓
Deploy to Cloud Run
    ✓ Update service
    ✓ Set environment vars
    ✓ Health checks
         ↓
Test Deployment
    ✓ Wait for readiness
    ✓ Health check
    ✓ API connectivity
         ↓
Notify (Optional)
    ✓ Slack message
    ✓ Deployment summary
```

---

## Environment Variables

### For GitHub Secrets

```
REACT_APP_API_BASE_URL=https://your-api-url.run.app
REACT_APP_ENV=production
```

### For Local Development (.env file)

```
REACT_APP_API_BASE_URL=http://localhost:8080
REACT_APP_ENV=development
REACT_APP_LOG_LEVEL=debug
```

---

## Cloud Run Pre-requisites

### Create Cloud Run Service Account

```bash
gcloud iam service-accounts create cloud-run-sa \
  --display-name="Cloud Run Service Account"
```

### Grant Necessary Permissions

```bash
# For Cloud SQL access (if needed)
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:cloud-run-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/cloudsql.client"

# For service account impersonation
gcloud iam service-accounts add-iam-policy-binding \
  "cloud-run-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountUser" \
  --member="serviceAccount:cloud-run-sa@$PROJECT_ID.iam.gserviceaccount.com"
```

---

## Monitoring & Verification

### Check Deployment Status

```bash
# View workflow runs
gh run list --repo YOUR_REPO

# View specific run
gh run view RUN_ID

# View logs
gh run view RUN_ID --log
```

### Monitor Cloud Run

```bash
# List deployments
gcloud run revisions list --service=fincore-npe-frontend

# View logs
gcloud run logs read fincore-npe-frontend --limit=50

# Get service URL
gcloud run services describe fincore-npe-frontend \
  --format='value(status.url)'

# Test service
curl $(gcloud run services describe fincore-npe-frontend \
  --format='value(status.url)')
```

---

## Troubleshooting Quick Reference

### Issue: Authentication Failed

**Cause:** WIF not configured correctly

**Solution:**
```bash
gcloud iam workload-identity-pools describe github-pool \
  --project=$PROJECT_ID \
  --location=global

# Verify service account has correct binding
gcloud iam service-accounts get-iam-policy \
  "github-actions-sa@$PROJECT_ID.iam.gserviceaccount.com"
```

### Issue: Build Failed

**Cause:** npm or TypeScript errors

**Solution:**
```bash
# Check workflow logs in GitHub Actions
# Look for specific npm or tsc error messages
# Common issues:
# - Missing dependencies: npm ci vs npm install
# - TypeScript errors: npm run type-check locally
# - Lint errors: npm run lint to fix
```

### Issue: Docker Build Failed

**Cause:** Missing files or Dockerfile error

**Solution:**
```bash
# Test locally
docker build -t fincore-frontend:test .
docker run -p 3000:3000 fincore-frontend:test

# Check Docker build logs in Actions
```

### Issue: Deployment Timeout

**Cause:** Cloud Run service taking too long to start

**Solution:**
```bash
# Check service status
gcloud run services describe fincore-npe-frontend

# View logs
gcloud run logs read fincore-npe-frontend --limit=100

# Redeploy
gcloud run deploy fincore-npe-frontend --image=...
```

---

## Best Practices Implemented

✅ **Security**
- Workload Identity Federation (no static keys)
- Service account with minimal permissions
- Non-root Docker user
- Secrets in GitHub, not in code

✅ **Reliability**
- Multi-stage Docker build
- Health checks
- Test phase before deployment
- Automatic rollback on failure

✅ **Performance**
- Cached npm dependencies
- Docker layer caching
- Optimized image size (~200MB)
- Fast deployments (~3-5 min)

✅ **Observability**
- Detailed workflow logs
- Slack notifications
- Deployment summaries
- Cloud logging

---

## Cost Estimation

| Service | Monthly Cost | Notes |
|---------|-------------|-------|
| Cloud Run | $5-15 | 256Mi, max 2 instances |
| Container Registry | Free | < 1GB images |
| GitHub Actions | Free | 2000 min/month free |
| Cloud Logging | $2-5 | 7-day retention |
| **Total** | **$10-25** | For NPE environment |

---

## Next Steps

1. ✅ **Today:**
   - [ ] Complete GCP setup (Phase 1)
   - [ ] Add GitHub secrets (Phase 2)
   - [ ] Push code to GitHub main (Phase 3)

2. ✅ **Tomorrow:**
   - [ ] Monitor first deployment
   - [ ] Test deployed application
   - [ ] Verify all endpoints

3. ✅ **This Week:**
   - [ ] Setup Slack notifications
   - [ ] Configure monitoring/alerts
   - [ ] Document deployment runbook

---

## File Structure

```
fincore-ui-application/
├── .github/
│   └── workflows/
│       ├── deploy-frontend.yml      ← Main deployment
│       ├── pr-validation.yml        ← PR checks
│       └── manual-deploy.yml        ← Manual trigger
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── stores/
│   ├── types/
│   ├── utils/
│   └── App.tsx
├── public/
│   └── index.html
├── Dockerfile                        ← Docker build
├── .dockerignore
├── .gitignore
├── package.json                      ← Dependencies & scripts
├── tsconfig.json
├── vite.config.ts
├── GITHUB_ACTIONS_SETUP.md          ← Detailed setup
├── CI_CD_QUICK_START.md             ← Quick reference
└── IMPLEMENTATION_PLAN.md           ← Full development plan
```

---

## Support & Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Workload Identity Federation](https://cloud.google.com/docs/authentication/workload-identity-federation)
- [Cloud Run Documentation](https://cloud.google.com/run/docs)
- [React TypeScript Best Practices](https://react-typescript-cheatsheet.netlify.app/)
- [Vite Documentation](https://vitejs.dev/)

---

**Last Updated:** December 16, 2025  
**Status:** ✅ Ready for Setup  
**Estimated Setup Time:** 30-45 minutes  
**Estimated First Deployment:** 5-10 minutes

---

## Quick Setup Command

If you have gcloud CLI installed:

```bash
# 1. Create service account & WIF (adjust PROJECT_ID and GITHUB_ORG)
export PROJECT_ID="your-project"
export GITHUB_ORG="your-org"
export PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format='value(projectNumber)')

# 2. Create and configure
bash < <(cat <<'EOF'
gcloud iam service-accounts create github-actions-sa --display-name="GitHub"
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:github-actions-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/run.admin"
gcloud iam workload-identity-pools create "github-pool" --project=$PROJECT_ID --location=global --display-name="GitHub"
gcloud iam workload-identity-pools providers create-oidc "github-provider" \
  --project=$PROJECT_ID --location=global --workload-identity-pool="github-pool" \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-mapping="google.subject=assertion.sub"
gcloud iam service-accounts add-iam-policy-binding "github-actions-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --project=$PROJECT_ID --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/$PROJECT_NUMBER/locations/global/workloadIdentityPools/github-pool/attribute.repository/$GITHUB_ORG/fincore-ui-application"
EOF
)

# 3. Get WIF provider and add to GitHub Secrets
WIF=$(gcloud iam workload-identity-pools providers describe github-provider \
  --project=$PROJECT_ID --location=global --workload-identity-pool=github-pool \
  --format='value(name)')
echo "Add to GitHub: WIF_PROVIDER=$WIF"
```

Then manually add GitHub Secrets and push code!
