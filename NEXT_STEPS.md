# Step 2-5: Complete Deployment

## ❓ I need your GitHub username

To give you the exact commands, please provide your GitHub username.

**Example**: If your GitHub profile is `https://github.com/john`, your username is `john`.

---

## Once you provide your username, run these commands:

### Step 2: Connect Repository
```bash
# Replace [YOUR_USERNAME] with your actual GitHub username
git remote add origin https://github.com/[YOUR_USERNAME]/Bangun.In.git
git branch -M main
git push -u origin main
```

### Step 3: Enable GitHub Pages
1. Go to your repository on GitHub
2. Click "Settings" → "Pages"  
3. Source: "Deploy from a branch"
4. Branch: `gh-pages` → `/` (root)
5. Click "Save"

### Step 4: Deploy
```bash
npm run deploy
```

### Step 5: Visit Your Site
```
https://[YOUR_USERNAME].github.io/Bangun.In/
```

---

**Provide your GitHub username and I'll give you the exact commands!**
