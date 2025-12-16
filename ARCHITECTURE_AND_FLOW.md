# React UI GitHub Actions CI/CD - Architecture & Flow

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Developer Workflow                          │
│                                                                 │
│  1. Clone repo → 2. Make changes → 3. Commit → 4. Push main   │
└────────────────────────┬────────────────────────────────────────┘
                         │ git push origin main
                         │
         ┌───────────────▼─────────────────┐
         │   GitHub Repository             │
         │  ├─ main branch                 │
         │  ├─ .github/workflows/*.yml    │
         │  ├─ src/                       │
         │  ├─ Dockerfile                │
         │  └─ package.json              │
         └───────────────┬─────────────────┘
                         │ Webhook trigger
                         │
      ┌──────────────────▼──────────────────┐
      │   GitHub Actions                    │
      │   (Linux Ubuntu Runner)             │
      │                                     │
      │  Job 1: Build & Test               │
      │  ├─ npm ci                         │
      │  ├─ npm run lint                   │
      │  ├─ npm run test                   │
      │  ├─ npm run build                  │
      │  └─ Upload artifacts              │
      │                                     │
      │  Job 2: Build Docker               │
      │  ├─ Docker build                   │
      │  ├─ Tag image                      │
      │  └─ Push to GCR                    │
      │                                     │
      │  Job 3: Deploy                     │
      │  ├─ Authenticate to GCP            │
      │  ├─ gcloud run deploy              │
      │  └─ Update environment vars        │
      │                                     │
      │  Job 4: Test                       │
      │  ├─ Wait for service               │
      │  ├─ Health check                   │
      │  └─ API connectivity               │
      │                                     │
      │  Job 5: Notify                     │
      │  └─ Send Slack message             │
      └────┬───────┬──────────────┬────────┘
           │       │              │
    ┌──────▼─┐ ┌──▼──────────┐ ┌─▼──────────────┐
    │ Google │ │Google Cloud │ │ Slack/Notify  │
    │ Cloud  │ │  Container  │ │ (Optional)    │
    │Project │ │  Registry   │ └────────────────┘
    └────┬───┘ └──┬──────────┘
         │        │
         │   ┌────▼────────┐
         │   │ GCR Image   │
         │   │ fincore-ui: │
         │   │ - latest    │
         │   │ - SHA       │
         │   └────┬────────┘
         │        │ Deploy
         │   ┌────▼──────────────────┐
         │   │   Google Cloud Run    │
         │   │                       │
         │   │  fincore-frontend     │
         │   │  ├─ Service URL      │
         │   │  ├─ Environment vars │
         │   │  ├─ Health checks    │
         │   │  ├─ Scaling (0-2)    │
         │   │  └─ Memory: 256Mi    │
         │   └────┬─────────────────┘
         │        │
         │   ┌────▼────────────────────┐
         │   │  Cloud Load Balancer   │
         │   │  ├─ SSL/TLS cert       │
         │   │  ├─ URL routing        │
         │   │  └─ Health monitoring  │
         │   └────┬────────────────────┘
         │        │
         └────────┴──────────────────────┐
                                          │
                              ┌───────────▼────────┐
                              │   Users / Browser  │
                              │                    │
                              │ https://service... │
                              │ ├─ React UI       │
                              │ ├─ TypeScript     │
                              │ ├─ Tailwind       │
                              │ └─ API calls      │
                              └────────────────────┘
```

---

## Detailed Job Execution Flow

```
Push to main branch
      │
      ▼
┌─────────────────────────────────────────┐
│ Job 1: build-and-test                  │
│ (Always runs on all branches)           │
│                                         │
│ Runs: ubuntu-latest                     │
│ Node: 20.x                             │
│                                         │
│ Steps:                                  │
│ 1. Checkout code                        │
│ 2. Setup Node.js + cache npm            │
│ 3. npm ci (clean install)               │
│ 4. npm run lint (ESLint)               │
│ 5. npm run type-check (TypeScript)     │
│ 6. npm run test (Unit tests)           │
│ 7. npm run build (Vite build)          │
│ 8. Upload artifacts (dist/)             │
│                                         │
│ Output: build artifacts on success      │
│         or failure details              │
└────┬────────────────────────────────────┘
     │ Only if previous succeeded
     │ AND push to main branch
     │
     ▼
┌──────────────────────────────────────────┐
│ Job 2: build-and-push                   │
│ (Only on main push)                     │
│                                         │
│ Runs: ubuntu-latest                     │
│ Needs: build-and-test                  │
│ Permissions: read contents,             │
│              write id-token             │
│                                         │
│ Steps:                                  │
│ 1. Checkout code                        │
│ 2. Authenticate to GCP (WIF)           │
│ 3. Setup Cloud SDK                      │
│ 4. Configure Docker for GCR             │
│ 5. Extract image metadata               │
│ 6. Build Docker image with caching     │
│    - Multi-stage build                  │
│    - Layer caching from previous runs   │
│ 7. Push to Google Container Registry    │
│    - Tag: latest                        │
│    - Tag: git SHA                       │
│ 8. Output image digest                  │
│                                         │
│ Output: Image in gcr.io/...            │
└────┬─────────────────────────────────────┘
     │ Only if build-and-push succeeded
     │
     ▼
┌──────────────────────────────────────────┐
│ Job 3: deploy                           │
│ (Only on main push)                     │
│                                         │
│ Runs: ubuntu-latest                     │
│ Needs: build-and-push                  │
│ Environment: GCP Project                │
│                                         │
│ Steps:                                  │
│ 1. Authenticate to GCP (WIF)           │
│ 2. Setup Cloud SDK                      │
│ 3. Deploy to Cloud Run:                 │
│    gcloud run deploy                    │
│    --image=gcr.io/.../latest           │
│    --platform=managed                   │
│    --region=europe-west2                │
│    --memory=256Mi                       │
│    --cpu=0.5                            │
│    --max-instances=2                    │
│    --set-env-vars=API_BASE_URL=...     │
│    --service-account=...                │
│                                         │
│ 4. Get service URL                      │
│ 5. Output deployment info               │
│                                         │
│ Output: Service deployed at URL         │
│         Environment variables set       │
│         Service account configured      │
└────┬─────────────────────────────────────┘
     │ Only if deploy succeeded
     │
     ▼
┌──────────────────────────────────────────┐
│ Job 4: test-deployment                  │
│ (Only on main push)                     │
│                                         │
│ Runs: ubuntu-latest                     │
│ Needs: deploy                           │
│                                         │
│ Steps:                                  │
│ 1. Authenticate to GCP (WIF)           │
│ 2. Setup Cloud SDK                      │
│ 3. Get service URL from Cloud Run       │
│ 4. Wait for service ready:              │
│    - Retry loop (30 attempts)           │
│    - Health check every 10 seconds      │
│    - Ensure HTTP 200 response           │
│                                         │
│ 5. Test frontend health:                │
│    - Curl service URL                   │
│    - Verify HTTP 200                    │
│                                         │
│ 6. Test API connectivity:               │
│    - Curl /actuator/health endpoint     │
│    - Verify connection to backend       │
│                                         │
│ Output: ✅ All tests passed             │
│         or ❌ Deployment failed         │
└────┬─────────────────────────────────────┘
     │ Only if test-deployment succeeded
     │ And SLACK_WEBHOOK_URL is set
     │
     ▼
┌──────────────────────────────────────────┐
│ Job 5: notify                           │
│ (Optional - Slack)                      │
│                                         │
│ Runs: ubuntu-latest                     │
│ Always: (runs regardless of result)     │
│                                         │
│ Steps:                                  │
│ 1. Determine deployment status          │
│ 2. Format Slack message:                │
│    - Deployment status (✅ or ❌)      │
│    - Repository info                    │
│    - Branch name                        │
│    - Commit SHA                         │
│    - Author                             │
│    - Workflow action button              │
│                                         │
│ 3. Send to Slack webhook                │
│                                         │
│ Output: Slack notification sent         │
│         (if webhook configured)         │
└──────────────────────────────────────────┘
```

---

## Authentication Flow (WIF)

```
┌─────────────────────────────────────────┐
│   GitHub Actions Job Starts             │
│   (Workflow run on ubuntu-latest)       │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│ Step: google-github-actions/auth@v2    │
│ with Workload Identity Federation      │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│ GitHub OIDC Token Generator            │
│ Creates JWT signed token with:          │
│ - Repository name                       │
│ - Repository owner                      │
│ - Branch                                │
│ - Commit SHA                            │
│ - Audience: sigstore                    │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│ Token sent to GCP STS (Security Token  │
│ Service) at:                            │
│ iamcredentials.googleapis.com           │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│ GCP Verifies:                           │
│ ✓ Token signature (GitHub OIDC)        │
│ ✓ Repository matches pool rules        │
│ ✓ Branch matches conditions             │
│ ✓ Token is not expired                  │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│ STS exchanges JWT for GCP credential:  │
│ - Temporary access token                │
│ - Valid for ~1 hour                     │
│ - Automatically rotated                 │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│ Credential used to assume service      │
│ account: github-actions-sa@PROJECT.iam │
│                                         │
│ Service account permissions:            │
│ - roles/run.admin (Cloud Run)          │
│ - roles/storage.admin (GCS)            │
│ - roles/iam.serviceAccountUser         │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│ Authenticated! Ready to:                │
│ - Access Google Cloud APIs              │
│ - Push to Container Registry            │
│ - Deploy to Cloud Run                   │
│ - Access Cloud Storage                  │
│                                         │
│ All operations logged in Cloud Audit   │
│ Logs with trace of GitHub Actions      │
└─────────────────────────────────────────┘
```

---

## Data Flow

```
┌─────────────────────┐
│  Source Code        │
│  (TypeScript/React) │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  GitHub Repository  │
│  (Raw source)       │
└──────────┬──────────┘
           │ Webhook
           ▼
┌─────────────────────────────────────────┐
│  GitHub Actions Runner                  │
│  (Temporary Ubuntu VM)                  │
│                                         │
│  ├─ checkout code                       │
│  ├─ npm ci → node_modules               │
│  ├─ npm run build → dist/               │
│  └─ npm run test → coverage/            │
└──────────┬──────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────┐
│  Docker Image Build                     │
│  (Multi-stage)                          │
│                                         │
│  Stage 1: builder                       │
│  ├─ FROM node:20-alpine                 │
│  ├─ npm ci                              │
│  ├─ npm run build → dist/               │
│  └─ ~700MB image                        │
│                                         │
│  Stage 2: runtime                       │
│  ├─ FROM node:20-alpine                 │
│  ├─ npm install -g serve                │
│  ├─ COPY --from=builder dist/           │
│  └─ ~200MB final image                  │
└──────────┬──────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────┐
│  Google Container Registry              │
│  (GCR - gcr.io/PROJECT/fincore-ui)     │
│                                         │
│  Image storage:                         │
│  ├─ fincore-ui:latest (current)         │
│  ├─ fincore-ui:SHA (versioned)          │
│  ├─ Metadata & tags                     │
│  └─ Available for deployment            │
└──────────┬──────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────┐
│  Google Cloud Run                       │
│  (Managed container service)            │
│                                         │
│  Deployment:                            │
│  ├─ Pull image from GCR                 │
│  ├─ Start container instances           │
│  ├─ Inject environment variables        │
│  ├─ Bind to port 3000                   │
│  ├─ Setup health checks                 │
│  └─ Route traffic                       │
│                                         │
│  Instance config:                       │
│  ├─ Memory: 256Mi                       │
│  ├─ CPU: 0.5                            │
│  ├─ Min instances: 0                    │
│  ├─ Max instances: 2                    │
│  └─ Timeout: 3600s                      │
└──────────┬──────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────┐
│  Google Cloud Load Balancer             │
│  (Global Application Load Balancer)     │
│                                         │
│  ├─ SSL/TLS termination                 │
│  ├─ URL routing rules                   │
│  ├─ Health checks                       │
│  └─ Geographic distribution             │
└──────────┬──────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────┐
│  Internet / Users                       │
│                                         │
│  ├─ Browser requests                    │
│  ├─ HTTPS connections                   │
│  ├─ React UI loads                      │
│  └─ API calls to backend                │
└─────────────────────────────────────────┘
```

---

## Environment Variables Flow

```
GitHub Secrets Store
├─ REACT_APP_API_BASE_URL
├─ REACT_APP_ENV
├─ GCP_PROJECT_ID
└─ ... (8 secrets total)
        │
        │ During workflow execution
        │
        ▼
GitHub Actions Environment
├─ Export as env vars
├─ Use in gcloud commands
└─ Pass to Cloud Run
        │
        │ gcloud run deploy
        │ --set-env-vars=KEY=VALUE
        │
        ▼
Cloud Run Service
├─ Inject into container
├─ Available to React app
├─ REACT_APP_API_BASE_URL = "https://..."
├─ REACT_APP_ENV = "production"
└─ Accessible via process.env
        │
        │ At runtime
        │
        ▼
React Application
├─ fetch(process.env.REACT_APP_API_BASE_URL)
├─ Connect to backend API
├─ Authenticate with JWT
└─ User interactions
```

---

## Rollback Strategy

```
Current Production
│
├─ Latest revision (Deployment A - BROKEN)
│  └─ Received 100% traffic
│
├─ Previous revision (Deployment B - WORKING)
│  └─ Stored in Cloud Run history
│
└─ Even earlier revision (Deployment C)
   └─ Also available for rollback

Detection Occurs:
1. Health check fails
2. Error rate > threshold
3. Manual detection

Automatic Rollback (in GitHub Actions):
  ❌ test-deployment job fails
  → Previous revision remains active
  → No automatic traffic shift needed

Manual Rollback:
  $ gcloud run deploy fincore-npe-frontend \
      --image=gcr.io/.../fincore-ui:PREVIOUS_SHA \
      --traffic=100

Result: Previous revision active again
        Data preserved
        No downtime
```

---

**Last Updated:** December 16, 2025  
**Version:** 1.0
