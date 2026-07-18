#!/bin/bash
# Script to build and prepare for GitHub Pages deployment

echo "Building Angular app for production..."
cd client
npm run build -- --configuration production

echo "Creating the single-page application fallback..."
cp ../docs/index.html ../docs/404.html

echo "Build complete! Files are in docs/ folder at the root"
echo "To deploy:"
echo "  1. git add docs/"
echo "  2. git commit -m 'Deploy to GitHub Pages'"
echo "  3. git push"

