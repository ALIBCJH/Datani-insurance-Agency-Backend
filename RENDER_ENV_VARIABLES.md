# 🔧 Render Environment Variables Guide

## Required Environment Variables

Copy these **exact values** from your local `.env` file and paste them into Render's Environment Variables section.

### How to Add in Render

1. Go to your Render dashboard
2. Select your web service
3. Click **"Environment"** tab on the left
4. Click **"Add Environment Variable"**
5. Add each variable below

---

## Variables to Add

### 1. PORT
**Key:** `PORT`  
**Value:** `5000`  
**Description:** The port your server runs on (Render may override this)

---

### 2. NODE_ENV
**Key:** `NODE_ENV`  
**Value:** `production`  
**Description:** Sets the environment to production mode

---

### 3. MONGO_URI
**Key:** `MONGO_URI`  
**Value:** Copy from your `.env` file  
**Example format:** `mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority`

**Your actual value from .env:**
```
mongodb+srv://javajuma:Jakes1234%3F@jakes.5imdy.mongodb.net/insuranceApp?retryWrites=true&w=majority&appName=jakes
```

⚠️ **IMPORTANT:** 
- Copy the ENTIRE string including `mongodb+srv://`
- Make sure the password is URL-encoded (special characters like `?` become `%3F`)
- Don't add quotes around it in Render

---

### 4. JWT_SECRET
**Key:** `JWT_SECRET`  
**Value:** Copy from your `.env` file (without quotes)

**Your actual value from .env:**
```
G7v#9xQ2mLp!5rTd8kHz$1wAsU4bVnYc
```

⚠️ **Note:** Remove the quotes when pasting into Render

---

### 5. JWT_EXPIRES_IN (Optional but recommended)
**Key:** `JWT_EXPIRES_IN`  
**Value:** `7d`  
**Description:** JWT tokens expire after 7 days

---

### 6. CLERK_SECRET_KEY (If using Clerk)
**Key:** `CLERK_SECRET_KEY`  
**Value:** Copy from your `.env` file

**Your actual value from .env:**
```
sk_test_43FZh8EEHeNdXk9imZFwbtUvJEtUFlTT8nxBJXzb2D
```

---

## Quick Copy-Paste Format for Render

Here's the exact format to use in Render (one variable per line):

```
Key: PORT
Value: 5000

Key: NODE_ENV
Value: production

Key: MONGO_URI
Value: mongodb+srv://javajuma:Jakes1234%3F@jakes.5imdy.mongodb.net/insuranceApp?retryWrites=true&w=majority&appName=jakes

Key: JWT_SECRET
Value: G7v#9xQ2mLp!5rTd8kHz$1wAsU4bVnYc

Key: JWT_EXPIRES_IN
Value: 7d

Key: CLERK_SECRET_KEY
Value: sk_test_43FZh8EEHeNdXk9imZFwbtUvJEtUFlTT8nxBJXzb2D
```

---

## Visual Guide

### In Render Dashboard:

```
┌─────────────────────────────────────────────────┐
│ Environment Variables                           │
├─────────────────────────────────────────────────┤
│                                                 │
│ Key: PORT                                       │
│ Value: 5000                                     │
│ [Add]                                           │
│                                                 │
│ Key: NODE_ENV                                   │
│ Value: production                               │
│ [Add]                                           │
│                                                 │
│ Key: MONGO_URI                                  │
│ Value: mongodb+srv://javajuma:Jakes1234%3F@... │
│ [Add]                                           │
│                                                 │
│ ... (continue for all variables)                │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## Common Mistakes to Avoid

❌ **DON'T:**
- Add quotes around values (Render adds them automatically)
- Add spaces before or after values
- Use different variable names (must match exactly)
- Forget to URL-encode special characters in MONGO_URI

✅ **DO:**
- Copy exact values from your `.env` file
- Remove quotes from JWT_SECRET
- Keep MONGO_URI as one long string
- Double-check spelling of variable names

---

## Verification

After adding all variables, verify in Render:

1. Click **"Environment"** tab
2. You should see 6 variables listed
3. Click the eye icon to reveal values and verify they're correct
4. Save changes

---

## Testing After Deployment

Once deployed, test your environment variables:

```bash
# Test health endpoint
curl https://your-app.onrender.com/health

# Test database connection (try to login)
curl -X POST https://your-app.onrender.com/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"testpass"}'
```

If you get errors, check Render logs:
1. Go to your service dashboard
2. Click **"Logs"** tab
3. Look for connection errors

---

## Security Reminder

⚠️ **After deployment:**
1. Rotate your MongoDB password (see SECURITY_CHECKLIST.md)
2. Generate a new JWT_SECRET
3. Update both your local `.env` and Render environment variables

---

## Summary Checklist

Before deploying, make sure you have:

- [ ] PORT = 5000
- [ ] NODE_ENV = production
- [ ] MONGO_URI = (your full MongoDB connection string)
- [ ] JWT_SECRET = (your secret key without quotes)
- [ ] JWT_EXPIRES_IN = 7d
- [ ] CLERK_SECRET_KEY = (your Clerk key)

All set? Click **"Save Changes"** in Render and deploy! 🚀
