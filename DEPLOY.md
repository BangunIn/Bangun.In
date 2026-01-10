# Bangun.In - GitHub Pages Deployment Guide

## 🚀 Quick Deploy (Manual)

### Prerequisites
- GitHub account
- Git repository created
- Code pushed to GitHub

### Steps

1. **Update Repository Name** (if different):
   - Open `vite.config.ts`
   - Change `base: '/Bangun.In/'` to `base: '/your-repo-name/'`

2. **Deploy**:
   ```bash
   npm run deploy
   ```

3. **Enable GitHub Pages**:
   - Go to your GitHub repository
   - Settings → Pages
   - Source: Deploy from a branch
   - Branch: `gh-pages` → `/` (root)
   - Save

4. **Access Your Site**:
   ```
   https://yourusername.github.io/Bangun.In/
   ```

---

## ⚡ Automatic Deploy (GitHub Actions)

### Setup (One-time)

1. **Push the workflow file** (already created):
   ```bash
   git add .github/workflows/deploy.yml
   git commit -m "Add GitHub Actions deployment"
   git push
   ```

2. **Enable GitHub Pages**:
   - Go to repository Settings → Pages
   - Source: **GitHub Actions**
   - Save

3. **Done!** Every push to `main` branch will auto-deploy.

### Verify Deployment

- Go to Actions tab in your GitHub repo
- Watch the deployment workflow run
- Once complete, visit your site

---

## 🔧 Troubleshooting

### Issue: 404 on assets

**Solution**: Verify `base` path in `vite.config.ts` matches your repo name exactly.

```typescript
// If repo is "my-3d-tool"
base: '/my-3d-tool/'

// If repo is "Bangun.In"
base: '/Bangun.In/'
```

### Issue: Build fails in Actions

**Solution**: Check Node version. Update `.github/workflows/deploy.yml`:
```yaml
node-version: '18'  # or '20'
```

### Issue: Can't find gh-pages branch

**Solution**: Run `npm run deploy` once manually to create the branch.

---

## 📝 Commands Reference

| Command | Description |
|---------|-------------|
| `npm run build` | Build for production |
| `npm run predeploy` | Build before deploy (runs automatically) |
| `npm run deploy` | Deploy to GitHub Pages |
| `git push` | Auto-deploy via GitHub Actions |

---

## 🌐 Custom Domain (Optional)

1. Add `CNAME` file to `public/` folder:
   ```
   yourdomain.com
   ```

2. Configure DNS:
   ```
   A record: 185.199.108.153
   A record: 185.199.109.153
   A record: 185.199.110.153
   A record: 185.199.111.153
   ```

3. Enable HTTPS in GitHub Pages settings

---

## ✅ Deployment Checklist

- [ ] gh-pages package installed
- [ ] vite.config.ts base path configured
- [ ] deploy script added to package.json
- [ ] GitHub Actions workflow created (optional)
- [ ] Code pushed to GitHub
- [ ] GitHub Pages enabled in repo settings
- [ ] Site accessible at GitHub Pages URL

---

**Your site will be live at**:
```
https://yourusername.github.io/Bangun.In/
```

🎉 **Ready to deploy!** Run `npm run deploy` or push to GitHub!
