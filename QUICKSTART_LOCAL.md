# Quick Start - Local Development

Follow these steps to run the application locally:

## Prerequisites

- Node.js 20+ installed
- npm or yarn package manager
- User Management API running (local or remote)

## Step 1: Install Dependencies

```bash
npm install
```

This installs all required packages:
- React 18
- TypeScript
- Vite (fast build tool)
- Tailwind CSS (styling)
- Zustand (state management)
- Axios (HTTP client)
- Vitest (testing framework)
- ESLint & Prettier (code quality)

## Step 2: Configure API Connection

The application is pre-configured to connect to:
- **Local**: `http://localhost:8080`
- **Remote**: `https://fincore-npe-api.run.app`

To use a different API URL, edit `.env.local`:

```env
VITE_API_BASE_URL=http://localhost:8080
```

## Step 3: Start Development Server

```bash
npm run dev
```

Output:
```
  VITE v5.0.0  ready in 123 ms

  ➜  Local:   http://localhost:3000/
  ➜  press h to show help
```

Open your browser and navigate to `http://localhost:3000`

## Step 4: Login

Use test credentials:

| Field | Value |
|-------|-------|
| Username | testuser |
| Password | password123 |

## Step 5: Explore Features

After logging in, you can:

1. **Dashboard** - View overview and statistics
2. **Users** - See all users with pagination
3. **Create User** - Add new users to the system
4. **My Profile** - View your account information

## Useful Commands

```bash
# Run unit tests
npm run test

# Check TypeScript types
npm run type-check

# Lint code
npm run lint

# Format code
npm run format

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── services/      # API integration
├── stores/        # State management
├── types/         # TypeScript types
├── utils/         # Utility functions
└── test/          # Test setup
```

## Next Steps

Once you've tested locally:

1. Verify API connectivity
2. Test login and user management features
3. Test pagination and CRUD operations
4. Check browser console for errors
5. Ready for GCP deployment

## Troubleshooting

### Port 3000 already in use?
```bash
npm run dev -- --port 3001
```

### Can't connect to API?
- Verify API base URL in `.env.local`
- Check if backend server is running
- Look for CORS errors in browser console

### Dependency issues?
```bash
rm -r node_modules package-lock.json
npm install
```

---

**Time to first running app**: ~2-3 minutes
