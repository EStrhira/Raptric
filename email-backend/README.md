# Standalone email backend

This Express service is available for integrations that explicitly use [CustomEmailService](../src/services/CustomEmailService.ts). For the current storefront's Netlify-backed contact and warranty forms, use the [project README](../README.md).

## Run locally

From `email-backend/`, install the locked dependencies with `npm ci`. Create a local `.env` from [the example](.env.example), then run `npm run dev`. For a hosted instance, run `npm start`. Both scripts use [server.js](server.js).

| Setting | What to configure |
| --- | --- |
| Provider | Choose `SENDGRID_API_KEY`, or configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS`. The server uses SendGrid when its key is set. |
| Mail identity | Set `FROM_EMAIL` to a sender permitted by the provider. Set `FROM_NAME` and `ADMIN_EMAIL` for the display name and contact recipient. |
| URLs and port | Set `WEBSITE_URL` to the address used in email links, `CORS_ORIGIN` to the requesting frontend's exact origin, and `PORT` to the service port. The default port is `3001`. |
| React integration | When using the standalone service, set `REACT_APP_EMAIL_SERVICE_URL` in the frontend to the backend origin, with no trailing `/api`. Keep provider credentials in the backend environment. |

For local integration, the frontend origin is usually `http://localhost:3000` and the backend origin is `http://localhost:3001`. For production on Raptric, use the actual frontend origin, such as `https://raptric.in`, and the deployed backend origin.

## Endpoints

| Method and path | Purpose |
| --- | --- |
| `GET /api/health` | Check that the HTTP service responds. |
| `POST /api/contact` | Send a contact message to the configured admin mailbox. |
| `POST /api/order-confirmation` | Send an order confirmation to the supplied customer address. |
| `POST /api/welcome` | Send a welcome email to the supplied user address. |

The [server](server.js) contains the request validation and templates. Start by opening [the local health endpoint](http://localhost:3001/api/health). A health response confirms HTTP access. Use controlled test recipients to verify actual email delivery separately. The service's `npm test` script is a placeholder.

For startup or delivery errors, check the selected provider, permitted sender, and backend logs. For CORS errors, compare the frontend origin against `CORS_ORIGIN`. Review deployment and access controls before exposing the mail endpoints publicly.
