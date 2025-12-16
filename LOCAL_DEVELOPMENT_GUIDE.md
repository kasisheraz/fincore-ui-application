# Local Development Guide

## Project Structure

```
fincore-ui-application/
├── src/
│   ├── components/          # Reusable React components
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   ├── Alert.tsx
│   │   ├── Button.tsx
│   │   └── Input.tsx
│   ├── pages/              # Page components
│   │   ├── LoginPage.tsx
│   │   ├── DashboardPage.tsx
│   │   └── UsersPage.tsx
│   ├── services/           # API services
│   │   └── apiService.ts   # Axios instance with JWT interceptors
│   ├── stores/             # Zustand state management
│   │   ├── authStore.ts    # Authentication state
│   │   └── userStore.ts    # User management state
│   ├── types/              # TypeScript type definitions
│   │   └── user.ts         # User-related interfaces
│   ├── utils/              # Utility functions
│   │   └── ProtectedRoute.tsx
│   ├── test/               # Test setup files
│   ├── App.tsx             # Main app component with routing
│   ├── main.tsx            # React DOM entry point
│   └── index.css           # Global styles
├── public/                 # Static files
├── index.html              # HTML entry point
├── vite.config.ts          # Vite configuration
├── vitest.config.ts        # Vitest configuration
├── tsconfig.json           # TypeScript configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── package.json            # Dependencies and scripts
├── .env.local              # Local environment variables
├── .env.development        # Development environment variables
└── .env.production         # Production environment variables
```

## Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

The project includes pre-configured environment files:

- **`.env.local`** - For local development (uses local API)
- **`.env.development`** - For development environment
- **`.env.production`** - For production deployment

### 3. Update Local API URL (if needed)

Edit `.env.local` to point to your local User Management API:

```env
VITE_API_BASE_URL=http://localhost:8080
VITE_ENV=local
```

### 4. Start Development Server

```bash
npm run dev
```

The application will start at `http://localhost:3000`

## Login Credentials

Test with these credentials (from User Management API):

- **Username**: `testuser`
- **Password**: `password123`

## Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview

# Run linting
npm run lint

# Fix linting issues
npm run lint -- --fix

# Type checking
npm run type-check

# Run unit tests
npm run test

# Run tests with coverage
npm run test -- --coverage

# Format code with Prettier
npm run format
```

## Project Features

### 1. **Authentication**
- JWT-based authentication
- Automatic token refresh on 401 responses
- Protected routes

### 2. **User Management**
- View users list with pagination
- Create new users
- Update user information
- Delete users
- Health checks

### 3. **State Management**
- Zustand for global state
- Separate stores for auth and users
- Persistent state in localStorage

### 4. **API Integration**
- Axios with custom interceptors
- JWT token management
- Error handling
- Health checks

### 5. **UI Components**
- Reusable Button component
- Reusable Input component
- Alert component for notifications
- Header and Sidebar navigation

### 6. **Styling**
- Tailwind CSS for utility-first styling
- Responsive design
- Dark mode ready

## Testing

### Run Unit Tests

```bash
npm run test
```

### Run Tests with Coverage

```bash
npm run test -- --coverage
```

### Test Structure

Tests use:
- **Vitest** as test runner
- **React Testing Library** for component testing
- **Jest DOM** for assertions

## Linting & Formatting

### ESLint

```bash
npm run lint              # Check for issues
npm run lint -- --fix    # Auto-fix issues
```

### Prettier

```bash
npm run format           # Format all files
```

## Building for Production

```bash
npm run build
```

Output will be in the `dist/` directory.

## API Endpoints

The application connects to the User Management API with these endpoints:

- `POST /auth/login` - User login
- `GET /users` - List all users (paginated)
- `GET /users/{id}` - Get user by ID
- `POST /users` - Create new user
- `PUT /users/{id}` - Update user
- `DELETE /users/{id}` - Delete user
- `POST /users/{id}/change-password` - Change password
- `GET /actuator/health` - Health check

## Environment Variables Reference

### Local Development (`.env.local`)
```env
VITE_API_BASE_URL=http://localhost:8080
VITE_ENV=local
```

### Development (`.env.development`)
```env
VITE_API_BASE_URL=https://fincore-npe-api.run.app
VITE_ENV=development
```

### Production (`.env.production`)
```env
VITE_API_BASE_URL=https://fincore-npe-api.run.app
VITE_ENV=production
```

## Troubleshooting

### Port 3000 Already in Use

```bash
npm run dev -- --port 3001
```

### API Connection Issues

1. Verify the API server is running
2. Check the `VITE_API_BASE_URL` in environment variables
3. Verify CORS headers are set correctly on the backend

### Build Issues

```bash
# Clear node_modules and reinstall
rm -r node_modules package-lock.json
npm install

# Clear Vite cache
npm run build -- --emptyOutDir
```

### Type Errors

```bash
# Verify TypeScript compilation
npm run type-check
```

## Next Steps

1. ✅ Install dependencies: `npm install`
2. ✅ Start dev server: `npm run dev`
3. ✅ Open `http://localhost:3000`
4. ✅ Login with test credentials
5. ✅ Navigate through the application
6. ✅ Test user management features

Once you've verified everything works locally, we'll:
- Configure GitHub repository
- Setup GCP project (fincore-project)
- Create GitHub Secrets
- Deploy to Cloud Run

---

**Last Updated:** December 16, 2025
