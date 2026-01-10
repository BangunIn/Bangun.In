# 🚀 GitHub Desktop Setup Guide

## Step 1: Download & Install

**Downloading now via browser...**

Once downloaded:
1. Run `GitHubDesktopSetup.exe`
2. It will install automatically
3. Sign in with your GitHub account (BangunIn)

## Step 2: Add Your Repository

1. In GitHub Desktop, click **File** → **Add local repository**
2. Click **Choose...** and select: `D:\Bangun.In`
3. Click **Add repository**

## Step 3: Publish to GitHub

1. Click the **Publish repository** button (top right)
2. Settings will appear:
   - Name: `Bangun.In` ✅ (already set)
   - Description: "Professional web-native 3D creation tool..." ✅
   - Keep this code private: ❌ (uncheck - make it public)
   - Organization: **BangunIn** (select your account)
3. Click **Publish repository**

## Step 4: Enable GitHub Pages

1. Go to: https://github.com/BangunIn/Bangun.In/settings/pages
2. **Source**: "Deploy from a branch"
3. **Branch**: Select `gh-pages` → `/` (root)
4. Click **Save**

Note: The `gh-pages` branch will be created in the next step.

## Step 5: Deploy

Back in your terminal:
```bash
npm run deploy
```

This will:
- Build the production bundle
- Create `gh-pages` branch
- Push to GitHub
- Deploy your site!

## Step 6: Visit Your Site! 🎉

After 1-2 minutes:
```
https://BangunIn.github.io/Bangun.In/
```

---

**Installing GitHub Desktop now...** Please wait for the download to complete!
