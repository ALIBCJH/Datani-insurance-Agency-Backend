# 🚀 Render Deployment Guide

## ✅ Pre-Deployment Checklist

Your backend is **READY** for deployment! Here's what's been verified:

- ✅ `.gitignore` properly excludes `.env` and `node_modules`
- ✅ `.env.example` created for reference
- ✅ Build script added to package.json
- ✅ TypeScript configuration correct
- ✅ Health check endpoint added
- ✅ Sensitive data removed from logs
- ✅ All routes properly configured
- ✅ Database connection configured
- ✅ CORS enabled

## 📋 Step-by-Step Deployment

### Step 1: Prepare for GitHub

**IMPORTANT: Before pushing to GitHub!**

1. **Verify .env is NOT tracked:**
   ```bash
   cd Insurance-App-Backend
   git status
   # Make sure .env is NOT listed
   ```

2. **If .env appears in git status, remove it:**
   ```bash
   git rm --cached .env
   git commit -m "Remove .env from tracking"
   ```

3. **Double-check .gitignore:**
   ```bash
   cat .gitignore
   # Should contain:
   # .env
   # node_modules
   ```

### Step 2: Push to GitHub

```bash
cd Insurance-App-Backend

# Initialize git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Initial backend deployment - Multiple policies feature"

# Add remote (replace with your repo URL)
git remote add origin https://github.com/YOUR_USERNAME/insurance-app-backend.git

# Push
git push -u origin main
```

### Step 3: Deploy to Render

#### 3.1 Create Render Account
1. Go to https://render.com
2. Sign up or log in
3. Connect your GitHub account

#### 3.2 Create New Web Service
1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repository
3. Select `insurance-app-backend` repository

#### 3.3 Configure Service

**Basic Settings:**
- **Name:** `insurance-app-backend` (or your preferred name)
- **Region:** Choose closest to your users
- **Branch:** `main`
- **Root Directory:** Leave empty (or `Insurance-App-Backend` if in monorepo)
- **Runtime:** `Node`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`

**Instance Type:**
- **Free** (for testing) or **Starter** ($7/month for production)

#### 3.4 Add Environment Variables

Click **"Environment"** tab and add these variables:

```
PORT=5000
NODE_ENV=production
MONGO_URI=mongodb+srv://javajuma:Jakes1234%3F@jakes.5imdy.mongodb.net/insuranceApp?retryWrites=true&w=majority&appName=jakes
JWT_SECRET=G7v#9xQ2mLp!5rTd8kHz$1wAsU4bVnYc
JWT_EXPIRES_IN=7d
CLERK_SECRET_KEY=sk_test_43FZh8EEHeNdXk9imZFwbtUvJEtUFlTT8nxBJXzb2D
```

**⚠️ IMPORTANT:** 
- Copy these from your local `.env` file
- Never commit these to GitHub
- Keep them secure in Render's dashboard

#### 3.5 Deploy

1. Click **"Create Web Service"**
2. Render will automatically:
   - Clone your repo
   - Install dependencies
   - Build TypeScript
   - Start the server
3. Wait 5-10 minutes for first deployment

### Step 4: Verify Deployment

Once deployed, you'll get a URL like: `https://insurance-app-backend.onrender.com`

**Test the endpoints:**

```bash
# Health check
curl https://your-app.onrender.com/health

# Root endpoint
curl https://your-app.onrender.com/

# Test login (replace with your URL)
curl -X POST https://your-app.onrender.com/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"your@email.com","password":"yourpassword"}'
```

### Step 5: Update Frontend

Update your frontend to use the Render URL:

**File:** `Insurance-App-Frontend/app/api/_config.js`

```javascript
// For production
export const API_URL = "https://your-app.onrender.com";

// Or use environment-based config
export const API_URL = __DEV__ 
  ? "http://localhost:5000" 
  : "https://your-app.onrender.com";
```

## 🔧 Render Configuration

### Auto-Deploy on Push

Render automatically deploys when you push to GitHub:

```bash
git add .
git commit -m "Update feature"
git push
# Render will auto-deploy in ~5 minutes
```

### Custom Domain (Optional)

1. Go to **Settings** → **Custom Domain**
2. Add your domain (e.g., `api.yourapp.com`)
3. Update DNS records as instructed
4. SSL certificate auto-generated

### Scaling

**Free Tier:**
- Spins down after 15 minutes of inactivity
- First request after spin-down takes ~30 seconds
- Good for testing

**Starter Tier ($7/month):**
- Always running
- No spin-down delays
- Better for production

## 📊 Monitoring

### View Logs

1. Go to your service dashboard
2. Click **"Logs"** tab
3. See real-time server logs

### Health Checks

Render automatically monitors: `https://your-app.onrender.com/health`

If health check fails, Render will restart the service.

## 🐛 Troubleshooting

### Build Fails

**Error:** `Cannot find module`
```bash
# Solution: Check package.json dependencies
npm install
npm run build
```

**Error:** `TypeScript compilation failed`
```bash
# Solution: Check tsconfig.json
# Make sure all imports use .js extension
```

### Runtime Errors

**Error:** `MONGO_URI is undefined`
- Check environment variables in Render dashboard
- Make sure all variables are set

**Error:** `Port already in use`
- Render automatically assigns PORT
- Use `process.env.PORT` (already configured)

### Slow First Request

- This is normal on Free tier (spin-down)
- Upgrade to Starter tier for always-on service
- Or use a cron job to ping every 10 minutes

## 🔐 Security Best Practices

### ✅ Already Implemented

- ✅ Environment variables not in code
- ✅ `.env` in `.gitignore`
- ✅ CORS enabled
- ✅ JWT authentication
- ✅ Password hashing (bcrypt)

### 🔒 Additional Recommendations

1. **Rate Limiting:**
   ```bash
   npm install express-rate-limit
   ```

2. **Helmet (Security Headers):**
   ```bash
   npm install helmet
   ```

3. **MongoDB IP Whitelist:**
   - Add Render's IP to MongoDB Atlas
   - Or allow all IPs (0.0.0.0/0) for Render

4. **Rotate Secrets Regularly:**
   - Update JWT_SECRET every 3-6 months
   - Update in Render environment variables

## 📱 Connect Frontend

### Update Frontend Config

**Development:**
```javascript
export const API_URL = "http://localhost:5000";
```

**Production:**
```javascript
export const API_URL = "https://your-app.onrender.com";
```

### Test Connection

```javascript
// In your React Native app
fetch(`${API_URL}/health`)
  .then(res => res.json())
  .then(data => console.log('Backend status:', data))
  .catch(err => console.error('Backend error:', err));
```

## 🎯 Deployment Checklist

Before going live:

- [ ] `.env` NOT in GitHub
- [ ] All environment variables set in Render
- [ ] Build succeeds
- [ ] Server starts without errors
- [ ] Health check returns 200
- [ ] Can login via API
- [ ] Can create policies
- [ ] Database connection works
- [ ] Frontend can connect
- [ ] CORS allows frontend domain
- [ ] SSL certificate active (automatic)

## 🚀 You're Ready!

Your backend is production-ready and can be deployed to Render right now!

### Quick Deploy Commands

```bash
# 1. Push to GitHub
cd Insurance-App-Backend
git add .
git commit -m "Ready for deployment"
git push origin main

# 2. Go to Render.com
# 3. Create Web Service
# 4. Connect GitHub repo
# 5. Add environment variables
# 6. Deploy!
```

### Your Deployed URLs

After deployment, you'll have:
- **API:** `https://your-app.onrender.com`
- **Health:** `https://your-app.onrender.com/health`
- **Admin:** `https://your-app.onrender.com/api/admin/*`
- **Policies:** `https://your-app.onrender.com/api/policies/*`
- **Customers:** `https://your-app.onrender.com/api/customers/*`

## 📞 Support

If you encounter issues:
1. Check Render logs
2. Verify environment variables
3. Test endpoints with Postman
4. Check MongoDB Atlas connection

---

**Congratulations!** Your backend is ready for production deployment! 🎉
