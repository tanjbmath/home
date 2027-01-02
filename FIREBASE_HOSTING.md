# Firebase Hosting deployment (tanjbhome)

Production target: https://tanjbhome.web.app/ (Firebase Spark Hosting only). GitHub Pages remains at https://tanjbmath.github.io/home/. Firebase output is generated from the same source; the PWA's root origin identity, canonical/share URLs and legacy preview redirect are adapted only inside firebase-dist. All linked games remain at their original origins and retain local progress. No Firebase SDK, Analytics, database, Functions, or storage bucket is required for this static site.

## First or later deploy

Run from repo root in an authenticated terminal (Google Cloud Shell is suitable):

```sh
npx --yes firebase-tools deploy --only hosting --project tanjbhome
```

The predeploy hook rebuilds the allowlisted static files with Node. Do not deploy any other Firebase resources. Check Spark plan remains active, then confirm all ten cards, the two showcase-only actions, PWA manifest/icon, service worker, rotating spotlight and OG image at the live URL. A prepared repository is not a confirmed deployment. GitHub continuous deployment uses the repository's `firebase-hosting.yml` workflow and Google Workload Identity Federation, authorized for this repository's main branch only; it does not require a service-account key. Never commit temporary `gha-creds-*.json` or service-account keys. Avoid unnecessary paid billing services.

## Continuous deployment

The owner configured Google IAM `arcade-hosting-ci` with Hosting Admin, API Keys Viewer, and Service Usage Consumer on `tanjbhome`, and a GitHub OIDC provider restricted to repository ID 1501951359, owner ID 311760465, and `refs/heads/main`. Each relevant main-branch push tests, builds, obtains short-lived credentials, deploys only Hosting, and verifies exact live file hashes. `workflow_dispatch` is available on main. No PR deployment, long-lived credentials, or Firebase App Hosting/Blaze upgrade is required. Verify the workflow run before claiming a deployment succeeded.
