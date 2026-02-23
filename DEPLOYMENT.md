# Deployment Guide — Disha Neural Dynamics Engine

## Prerequisites

- Code downloaded/cloned to local machine
- (Optional) Git installed
- (Optional) Vercel CLI installed

## Method 1: Vercel CLI (Recommended)

### Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

### Step 2: Navigate to Project Directory

```bash
cd disha-neural-dynamics
```

### Step 3: Deploy

```bash
vercel
```

### Step 4: Follow Prompts

```
? Set up and deploy "~/disha-neural-dynamics"? [Y/n] y
? Which scope do you want to deploy to? [Your Account]
? Link to existing project? [y/N] n
? What's your project's name? disha-neural-dynamics
? In which directory is your code located? ./
```

### Step 5: Access Your Deployment

```
✅ Production: https://disha-neural-dynamics.vercel.app
```

### Step 6: (Optional) Custom Domain

```bash
vercel domains add yourdomain.com
```

---

## Method 2: Vercel Dashboard (GitHub)

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/disha-neural-dynamics.git
git push -u origin main
```

### Step 2: Import to Vercel

1. Visit [vercel.com/new](https://vercel.com/new)
2. Click "Import Project"
3. Select "Import Git Repository"
4. Choose your GitHub repository
5. Click "Import"

### Step 3: Configure Project

**Framework Preset:** Other  
**Root Directory:** ./  
**Build Command:** (leave empty)  
**Output Directory:** (leave empty)  
**Install Command:** (leave empty)

### Step 4: Deploy

Click "Deploy" — deployment completes in ~30 seconds.

### Step 5: Access

Your app is live at `https://disha-neural-dynamics.vercel.app`

---

## Method 3: Drag & Drop (No CLI/Git)

### Step 1: Prepare Folder

Ensure your folder contains:
```
index.html
styles.css
app.js
package.json
vercel.json
README.md
```

### Step 2: Visit Vercel

Go to [vercel.com](https://vercel.com) and sign in.

### Step 3: Drag & Drop

Drag the entire `disha-neural-dynamics` folder into the Vercel dashboard.

### Step 4: Deploy

Vercel automatically detects and deploys your static site.

### Step 5: Access

Your app is instantly live.

---

## Alternative Platforms

### Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod
```

### GitHub Pages

```bash
# In your repo settings, enable GitHub Pages
# Set source to main branch, / (root)
# Access at https://yourusername.github.io/disha-neural-dynamics
```

### Cloudflare Pages

1. Visit [pages.cloudflare.com](https://pages.cloudflare.com)
2. Connect GitHub repository
3. Deploy with zero configuration

---

## Verification

After deployment, test:

1. ✅ Page loads correctly
2. ✅ Canvas renders
3. ✅ Sliders respond
4. ✅ Training completes without errors
5. ✅ Neural predictions display
6. ✅ Mode toggle works
7. ✅ Mobile responsive layout
8. ✅ No console errors

---

## Troubleshooting

### Issue: TensorFlow.js fails to load

**Solution:** Check CORS headers in `vercel.json` — already configured.

### Issue: Canvas not rendering

**Solution:** Check browser DevTools console for errors. Ensure TensorFlow.js CDN is accessible.

### Issue: Slow training on mobile

**Expected behavior.** Training should complete in 3–7 seconds on mid-range devices.

### Issue: Layout breaks on mobile

**Solution:** Clear browser cache. Ensure latest code deployed.

---

## Performance Monitoring

### Vercel Analytics (Optional)

```bash
vercel --prod
# Enable analytics in Vercel dashboard
```

### Lighthouse Score

Run Lighthouse audit:
- Performance: >90
- Accessibility: >95
- Best Practices: >95
- SEO: >90

---

## Custom Domain Setup

### Vercel

```bash
vercel domains add neural.yourdomain.com
# Follow DNS configuration instructions
```

### DNS Records

Add CNAME record:
```
neural.yourdomain.com → cname.vercel-dns.com
```

---

## Continuous Deployment

**Vercel automatically redeploys on:**
- Git push to `main` branch
- Manual trigger in dashboard

**GitHub Actions (Optional):**

```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
```

---

## Cost

**All platforms offer free tier:**
- Vercel: Unlimited personal projects
- Netlify: 100GB bandwidth/month
- GitHub Pages: Unlimited static hosting
- Cloudflare Pages: Unlimited requests

**This project stays within free limits.**

---

## Support

- Vercel Docs: [vercel.com/docs](https://vercel.com/docs)
- Netlify Docs: [docs.netlify.com](https://docs.netlify.com)
- GitHub Pages: [pages.github.com](https://pages.github.com)