# PocketBolt hosted deployment

This branch adds a Render Blueprint so the existing Flask application can be deployed as a small test-mode web service. It also stages the browser assets: the repository currently stores frontend files in the repository root, but `app.py` serves them from `static/`.

## Start deployment

1. Open the Render Blueprint deployment flow: https://render.com/deploy?repo=https://github.com/followmecloselyprosperity777-hue/Pre-trial-Release-Services-/tree/pocketbolt-android-deploy
2. Sign in to Render and authorize access to the repository if prompted.
3. Review the Blueprint and choose **Apply** to create the service. This step requires your Render account; I cannot accept provider terms or create an account on your behalf.
4. Wait for the deploy and open the `onrender.com` service URL Render assigns. The `/healthz` route reports service health.

The Blueprint requests Render's free web-service plan. Free instances may sleep when idle, and **the SQLite database is placed under `/tmp` and is ephemeral**: accounts and simulated activity may be reset when the service restarts or redeploys. This is deliberately a prototype deployment, not a durable wallet. Before live checkout, upgrade to a plan that supports a persistent disk, attach the disk, and change `POCKETBOLT_DB` to a file path under its mount point.

On startup, `seed.py` creates zero-balance demo accounts if they do not already exist. Demo credentials are `denzel`, `maya`, or `jordan` with password `demo1234`. New signups also start at $0. The service uses a generated Flask session secret and HTTPS-only cookies. The P2P wallet remains simulated. An optional, separate Stripe Checkout page at `/checkout` accepts direct service payments.

## Configure direct Stripe service checkout

1. In Render, set `STRIPE_CHECKOUT_SECRET_KEY` to your Stripe **test** secret key, `PUBLIC_BASE_URL` to the service's HTTPS URL, and `STRIPE_WEBHOOK_SECRET` to the signing secret created in Stripe.
2. In Stripe, register `https://<your-service>.onrender.com/api/stripe/webhook` for `checkout.session.completed` and `checkout.session.expired`.
3. Use Stripe test mode to complete a payment and confirm it is marked paid by the webhook.
4. Before live payments, switch to an eligible, verified Stripe account and live credentials. Attach a persistent disk and change `POCKETBOLT_DB` from `/tmp/pocketbolt.db` to a database file under the disk mount; live checkout is blocked while using `/tmp`.

The customer-entered amount is not checked against an invoice, so reconcile the optional reference yourself; do not use this form for fixed invoices that must be paid in exact amounts. This accepts payment only for your own services. It does not enable P2P transfers, wallet funding, or cash-out. Do not treat simulated balances as real money. Review Stripe eligibility, legal requirements, service terms, refunds, disputes, and accounting before charging customers.

## Local check

```sh
python -m pip install -r requirements.txt
python prepare_deploy.py
python -m pytest -q
```
