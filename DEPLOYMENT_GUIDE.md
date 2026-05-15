# Complete DevOps Deployment Guide

## Table of Contents
1. [Local Docker Setup](#local-docker-setup)
2. [GitHub Actions CI/CD Pipeline](#github-actions-cicd-pipeline)
3. [Deployment to Render](#deployment-to-render)
4. [Common Errors & Fixes](#common-errors--fixes)
5. [Security Best Practices](#security-best-practices)

---

## Local Docker Setup

### Prerequisites
- Install [Docker Desktop](https://www.docker.com/products/docker-desktop)
- Ensure Docker and Docker Compose are running

### Step 1: Build and Run with Docker Compose

```bash
# Navigate to project root
cd d:\study_files\PROJECTS\SMART_ENERGY_MS

# Create .env file from template
copy .env.example .env

# Build and start all services
docker-compose up --build

# Run in background
docker-compose up -d --build
```

### Step 2: Verify Services
```bash
# Check running containers
docker-compose ps

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Step 3: Access Application
- **Frontend**: http://localhost
- **Backend API**: http://localhost:5000
- **MongoDB**: localhost:27017 (admin/password123)

### Step 4: Stop and Cleanup
```bash
# Stop all services
docker-compose down

# Remove volumes (deletes database)
docker-compose down -v

# Remove all images
docker-compose down --rmi all
```

---

## GitHub Actions CI/CD Pipeline

### Prerequisites
1. GitHub repository initialized
2. Node.js 18+ installed

### Step 1: Push Code to GitHub

```bash
# Initialize git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit with Docker and CI/CD setup"

# Add remote (replace with your repo)
git remote add origin https://github.com/yourusername/smart-energy-ms.git

# Push to main branch
git branch -M main
git push -u origin main
```

### Step 2: Configure GitHub Secrets

Go to **Settings → Secrets and variables → Actions** in your GitHub repository and add:

#### For Docker Push (optional):
```
GITHUB_TOKEN: (auto-provided)
```

#### For Render Deployment:
```
RENDER_API_KEY: <your_render_api_key>
RENDER_BACKEND_SERVICE_ID: <backend_service_id>
RENDER_FRONTEND_SERVICE_ID: <frontend_service_id>
RENDER_BACKEND_URL: backend.onrender.com
RENDER_FRONTEND_URL: frontend.onrender.com
```

#### For Slack Notifications (optional):
```
SLACK_WEBHOOK: https://hooks.slack.com/services/YOUR/WEBHOOK/URL
```

### Step 3: Workflow Execution

**Automatic Triggers:**
- Push to `main` or `develop` branch
- Pull requests to `main` or `develop`

**Manual Trigger (if needed):**
Go to **Actions → Build and Deploy → Run workflow**

**Workflow Jobs:**
1. ✅ **test-backend**: Installs deps, runs linter
2. 🐳 **build-and-push**: Builds Docker images, pushes to registry
3. 🚀 **deploy-render**: Deploys to Render
4. 📢 **notify-failure**: Sends Slack notification on failure

### Step 4: Monitor Pipeline

```bash
# Check Actions tab in GitHub for real-time logs
# View detailed logs for each job
```

---

## Deployment to Render

### Step 1: Create Render Account
1. Go to [render.com](https://render.com)
2. Sign up and connect your GitHub account
3. Create new Web Services

### Step 2: Deploy Backend Service

1. **Create Web Service**
   - Select your repository
   - Name: `smart-energy-backend`
   - Runtime: `Node`
   - Build Command: `npm ci`
   - Start Command: `npm start`
   - Instance Type: `Free` (or Starter)

2. **Set Environment Variables** (Environment tab)
   ```
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/smart_energy
   PORT=5000
   ```

3. **Configure Health Check**
   - Path: `/health`
   - Poll Interval: 30s
   - Timeout: 3s
   - Failure Threshold: 3

4. **Deploy**
   - Click "Create Web Service"
   - Render automatically deploys from GitHub

### Step 3: Deploy Frontend Service

1. **Create Web Service**
   - Select your repository
   - Name: `smart-energy-frontend`
   - Runtime: `Node`
   - Build Command: `npm ci && npm run build`
   - Start Command: `npm run preview` (or use Dockerfile)
   - Instance Type: `Free`

2. **Set Environment Variables**
   ```
   VITE_API_URL=https://smart-energy-backend.onrender.com
   ```

3. **Deploy**
   - Click "Create Web Service"

### Step 4: Connect Domain (Optional)

1. Go to **Settings → Custom Domain**
2. Add your domain name
3. Update DNS records with provided values
4. Enable auto-renewal

### Step 5: Monitor Deployment

- **Logs**: View real-time logs in Render dashboard
- **Metrics**: Check CPU, Memory, Network usage
- **Alerts**: Set up email notifications

---

## Common Errors & Fixes

### Error 1: Port Already in Use

**Problem:**
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution:**
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill process (Windows)
taskkill /PID <PID> /F

# Or change port in .env
PORT=5001
```

### Error 2: MongoDB Connection Failed

**Problem:**
```
MongooseError: connect ECONNREFUSED 127.0.0.1:27017
```

**Solution:**
```bash
# Ensure MongoDB container is running
docker-compose ps

# Check MongoDB logs
docker-compose logs mongodb

# Restart MongoDB
docker-compose restart mongodb

# Verify connection string in .env
MONGODB_URI=mongodb://admin:password123@mongodb:27017/smart_energy?authSource=admin
```

### Error 3: Docker Build Fails

**Problem:**
```
failed to solve with frontend dockerfile.v0: failed to build LLB
```

**Solution:**
```bash
# Clear Docker cache
docker system prune -a

# Rebuild with no cache
docker-compose build --no-cache

# Check Dockerfile syntax
```

### Error 4: Frontend Can't Connect to Backend

**Problem:**
```
CORS error or API timeout
```

**Solution:**
```bash
# 1. Check backend is running
docker-compose ps

# 2. Verify VITE_API_URL in frontend .env
VITE_API_URL=http://backend:5000  # Docker
VITE_API_URL=http://localhost:5000  # Local dev

# 3. Check nginx.conf proxy settings

# 4. Verify CORS configuration in backend/index.js
```

### Error 5: Render Deployment Fails

**Problem:**
```
Build failed: npm ERR! code ENOENT
```

**Solution:**
```bash
# 1. Check package.json exists in root
# 2. Ensure package-lock.json is committed to git
# 3. Verify build command is correct
# 4. Check environment variables are set in Render dashboard
# 5. Review logs: Render Dashboard → Logs tab
```

### Error 6: GitHub Actions Workflow Fails

**Problem:**
```
Error: Can't find variable RENDER_API_KEY
```

**Solution:**
```bash
# 1. Go to GitHub repo → Settings → Secrets and variables → Actions
# 2. Add missing secrets
# 3. Check secret names match workflow file
# 4. Ensure secrets are available to the branch
```

---

## Security Best Practices

### 1. Environment Variables
```bash
# ✅ Good: Use .env for sensitive data
MONGO_PASSWORD=secure_random_password_here
RENDER_API_KEY=sk_live_xxxxxxxxxxxxx

# ❌ Bad: Never commit secrets
```

### 2. Docker Security
```dockerfile
# ✅ Use non-root user
USER nodejs

# ✅ Minimal base image
FROM node:18-alpine

# ❌ Never run as root
# ❌ Don't use large images
```

### 3. GitHub Secrets
- Store all sensitive data in GitHub Secrets
- Never hardcode API keys or passwords
- Use environment-specific secrets

### 4. Render Security
- Enable auto-deploys only for `main` branch
- Use private repositories
- Enable firewall rules if needed
- Rotate API keys regularly

### 5. MongoDB Security
```bash
# ✅ Use authentication
MONGODB_URI=mongodb://user:pass@host/db

# ✅ Enable encryption
# ❌ Never expose credentials in logs
```

---

## Useful Commands

### Docker Commands
```bash
# Build specific service
docker-compose build backend

# Run single service
docker-compose up mongodb

# Execute command in container
docker-compose exec backend npm test

# Remove dangling images/containers
docker system prune

# View container logs with timestamps
docker-compose logs --timestamps -f backend
```

### Git Commands
```bash
# View remote
git remote -v

# Create new branch for feature
git checkout -b feature/new-feature

# Push to Render
git push origin main

# Check git status
git status
```

### Monitoring
```bash
# Check container resource usage
docker stats

# View container details
docker inspect smart-energy-backend

# Health check status
docker ps --format "table {{.Names}}\t{{.Status}}"
```

---

## Next Steps

1. ✅ Set up local Docker environment
2. ✅ Push code to GitHub with CI/CD pipeline
3. ✅ Configure GitHub secrets
4. ✅ Create Render services
5. ✅ Test deployment pipeline
6. ✅ Monitor application in production
7. ✅ Set up automated backups for MongoDB

For more help:
- [Docker Documentation](https://docs.docker.com/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Render Documentation](https://render.com/docs)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
