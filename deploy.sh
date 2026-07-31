#!/bin/bash
set -e

echo "Whimshare Academy - Deploy to GitHub + Vercel"
echo "=============================================="
echo ""

if [ ! -d .git ]; then
  echo "Initializing Git repository..."
  git init
fi

if ! git remote get-url origin >/dev/null 2>&1; then
  echo "No 'origin' remote found."
  echo "Create a GitHub repo, then run:"
  echo "  git remote add origin https://github.com/<you>/whimshare-academy.git"
  exit 1
fi

if [ -n "$(git status --porcelain)" ]; then
  echo "You have uncommitted changes:"
  git status --short
  echo ""
  read -p "Commit and push them now? [y/N] " confirm
  if [ "$confirm" = "y" ] || [ "$confirm" = "Y" ]; then
    git add -A
    git commit -m "Update Whimshare Academy"
  else
    echo "Aborting - commit or stash your changes first."
    exit 1
  fi
fi

branch=$(git branch --show-current)
echo "Pushing '$branch' to origin..."
git push -u origin "$branch"

echo ""
echo "Pushed to GitHub."
echo ""
echo "Before your first deploy, set these environment variables in the Vercel"
echo "project settings (Project > Settings > Environment Variables):"
echo "  JWT_SECRET               - any long random string"
echo "  ADMIN_PASSWORD           - password for the /admin console"
echo "  ADMIN_EMAIL              - your login email, auto-promoted to instructor"
echo "  TURSO_DATABASE_URL       - from 'turso db show <db-name> --url'"
echo "  TURSO_AUTH_TOKEN         - from 'turso db tokens create <db-name>'"
echo "  BLOB_READ_WRITE_TOKEN    - from the Vercel Blob store you create for this project"
echo ""
echo "If this is the first deploy, run:"
echo "  vercel link"
echo "  vercel --prod"
echo ""
echo "If the project is already linked and connected to this GitHub repo,"
echo "Vercel will deploy automatically from this push."
