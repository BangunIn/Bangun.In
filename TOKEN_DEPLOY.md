# 🔑 Deploy with Personal Access Token

## Step 1: Create Token (Browser is opening now...)

Once the page loads:
1. **Note**: "Bangun.In Deployment"
2. **Expiration**: 90 days
3. **Scopes**: Check ✅ `repo` (all repo permissions)
4. Click **"Generate token"**
5. **COPY THE TOKEN** immediately (you won't see it again!)

## Step 2: Push to GitHub with Token

Once you have your token, run this command:

```bash
# Replace YOUR_TOKEN_HERE with the actual token you copied
git push -u https://YOUR_TOKEN_HERE@github.com/BangunIn/Bangun.In.git main
```

**Example**:
```bash
# If your token is: ghp_ABC123XYZ...
git push -u https://ghp_ABC123XYZ@github.com/BangunIn/Bangun.In.git main
```

## Step 3: Enable GitHub Pages

1. Go to: https://github.com/BangunIn/Bangun.In/settings/pages
2. Source: "Deploy from a branch"
3. Branch: `gh-pages` → `/` (root)
4. Click "Save"

## Step 4: Deploy

```bash
npm run deploy
```

## Step 5: Visit Your Site!

```
https://BangunIn.github.io/Bangun.In/
```

---

**Opening token creation page now...** Please wait!
