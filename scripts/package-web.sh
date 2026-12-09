#!/usr/bin/env bash
# Builds the web version and packages it for drag-and-drop hosting (Netlify Drop).
# Renames folders that upload tools skip (node_modules, _expo) and adds a single-page-app redirect.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist site Thesis-website.zip
npx expo export --platform web
cp -r dist site
cd site
find assets/node_modules/@expo/vector-icons -name "*.ttf" ! -name "Feather.*" -delete
find assets/node_modules/@expo-google-fonts/inter -name "*.ttf" | grep -v -E "/(400Regular|500Medium|600SemiBold|700Bold)/" | xargs rm -f
mv _expo xpo
mv assets/node_modules assets/nm
grep -rl -e "/_expo/" -e "assets/node_modules/" . | xargs sed -i.bak -e 's#/_expo/#/xpo/#g' -e 's#assets/node_modules/#assets/nm/#g'
find . -name "*.bak" -delete
sed -i.bak 's#<title>[^<]*</title>#<title>Thesis</title><meta name="theme-color" content="\#F7F7F5" /><meta name="apple-mobile-web-app-capable" content="yes" /><meta name="apple-mobile-web-app-title" content="Thesis" />#' index.html && rm -f index.html.bak
printf '/*    /index.html   200\n' > _redirects
zip -qr ../Thesis-website.zip .
echo "Created Thesis-website.zip: drag it onto your Netlify site's Deploys page."
