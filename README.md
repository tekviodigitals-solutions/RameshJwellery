# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Rates, WhatsApp and silver requests

For a standalone Supabase project, apply [the rates and callbacks SQL](database/rates-and-callbacks.sql) in the SQL Editor after the base schema and before deploying this version. Existing inquiries keep their original data and show a blank callback slot in Admin.

The store uses `+91 9819624399` for WhatsApp. Set `VITE_WHATSAPP_NUMBER` in Vercel to override it with another international number and redeploy. Product links open a draft WhatsApp message with the product name for the customer to send.

Set `VITE_SHOW_PRODUCT_PRICES=false` to hide product estimates. When enabled, the estimate uses the shop's selling rate per gram, product weight and making charge.


## Customer accounts

In the standalone Supabase project's Authentication settings, enable new user sign-ups, enable the Phone provider, configure an SMS provider, and require phone confirmations. Keep email sign-ups disabled if the project supports per-provider sign-up controls. Customers register with a name, phone number and password, then confirm their phone by SMS. Existing admin email/password accounts still use `/auth`.

Apply [the customer accounts SQL](database/customer-accounts.sql) after the rates and callbacks SQL and deploy the corresponding frontend together. The SQL requires a verified account for new silver requests and allows only administrators to retrieve customer activity. The dashboard counts verified phone accounts and distinct customers whose most recent sign-in falls on the current date in India.

## Storefront review branch

The guest enquiry version uses `database/storefront-operations.sql` and does not require SMS registration for public requests. Follow the [staging and production checklist](docs/DEPLOYMENT_CHECKLIST.md) and see the [owner guide](docs/ADMIN_GUIDE.md).
