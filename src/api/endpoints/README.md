# REST API Endpoints

<Badge type="tip" vertical="top" text="REST API" />

These are the Fluent Forms REST endpoints supported for your own code and integrations.

Base URL: `https://your-site.com/wp-json/fluentform/v1/`

Every request needs a signed-in WordPress user with the Fluent Forms permission the endpoint checks. See [Authentication](/api/authentication/). To try the endpoints from your browser, use the [interactive reference](/api/reference/).

| Page | Endpoints |
|------|-----------|
| [Forms](./forms.md) | `GET /forms`, `GET /forms/{form_id}` |
| [Entries](./submissions.md) | `GET /submissions`, `GET /submissions/{entry_id}`, `POST /submissions/{entry_id}/status`, notes: `GET`, `POST`, `PUT`, `DELETE` |
| [Form Submission](./form-submit.md) | `POST /form-submit` |
| [Reports](./report.md) | `GET /report/forms/{form_id}` |

::: info Other routes in the namespace
The `fluentform/v1` namespace has more routes. They serve the Fluent Forms admin screens, and can change in any release without notice. Build on the endpoints above, or [add your own](/api/extending-rest-api/).
:::
