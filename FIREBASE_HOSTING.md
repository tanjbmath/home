# Firebase Hosting deployment (tanjbhome)

Production target: https://tanjbhome.web.app/ (Firebase Spark Hosting only). GitHub Pages remains at https://tanjbmath.github.io/home/. Firebase output is generated from the same source; the PWA's root origin identity, canonical/share URLs and legacy preview redirect are adapted only inside firebase-dist. All linked games remain at their original origins and retain local progress. No Firebase SDK, Analytics, database, Functions, or storage bucket is required for this static site.

## First or later deploy

Run from repo root in an authenticated terminal (Google Cloud Shell is suitable):

```sh
npx --yes firebase-tools deploy --only hosting --project tanjbhome
````

The predeploy hook rebuilds the allowlisted static files with Node. Do not deploy any other Firebase resources. Check Spark plan remains active, then confirm all eleven cards, PWA manifest/icon, service worker, rotating spotlight and OG image at the live URL. A prepared repository is not a confirmed deployment. If GitHub continuous deployment is desired, use Firebase's official `firebase init hosting:github` while signed in and restrict it to Hosting; never commit service-account keys. Avoid unnecessary paid billing services.
