# Build a Login Form

<Badge type="tip" vertical="top" text="Guide" />

Use a Fluent Forms form as a login form for existing WordPress users. The snippet checks the email and password, signs the user in, and redirects them. It stops the submission before it is saved, so login attempts don't appear as entries.

::: tip
For login security features such as two-factor authentication, social login, rate limiting and audit logs, use the free [Fluent Auth](https://fluentauth.com/) plugin instead of a custom form.
:::

## 1. Build the form

1. Create a blank form.
2. Add an **Email** field and a **Password** field.
3. Under **Advanced Options**, set the Email field's **Name Attribute** to `email` and the Password field's to `password`.
4. Optional: add a **Hidden** field named `refer_url` with the value `{http_referer}` to send users back to the page they came from.
5. Save the form, note its ID, and place it on a page with its shortcode.

## 2. Add the code

Add this to your theme's `functions.php` or a code snippets plugin, and change `$targetFormId` to your form's ID.

```php
add_action('fluentform/before_insert_submission', function ($insertData, $data, $form) {
    $targetFormId = 23;

    if ($form->id != $targetFormId) {
        return;
    }

    $redirectUrl = home_url();

    $referUrl = isset($data['refer_url']) ? esc_url_raw($data['refer_url']) : '';
    if ($referUrl && wp_validate_redirect($referUrl, false)) {
        $redirectUrl = $referUrl;
    }

    if (is_user_logged_in()) {
        wp_send_json_success([
            'result' => [
                'redirectUrl' => $redirectUrl,
                'message'     => 'You are already logged in. Redirecting…',
            ],
        ]);
    }

    $email = isset($data['email']) ? sanitize_email($data['email']) : '';
    $password = isset($data['password']) ? (string) $data['password'] : '';

    if (!$email || $password === '') {
        wp_send_json([
            'errors' => ['email' => ['Please enter your email and password.']],
        ], 423);
    }

    $user = wp_authenticate($email, $password);

    if (is_wp_error($user)) {
        wp_send_json([
            'errors' => ['password' => ['The email or password is not correct.']],
        ], 423);
    }

    wp_clear_auth_cookie();
    wp_set_current_user($user->ID);
    wp_set_auth_cookie($user->ID);

    wp_send_json_success([
        'result' => [
            'redirectUrl' => $redirectUrl,
            'message'     => 'You are logged in. Redirecting…',
        ],
    ]);
}, 10, 3);
```

## How it works

- [`fluentform/before_insert_submission`](/hooks/actions/submission/#fluentform_before_insert_submission) runs after validation and just before the entry is saved. `$data` holds the submitted values keyed by name attribute.
- `wp_send_json_success()` with `result.redirectUrl` ends the request; the form shows `message` and then redirects. Nothing is saved.
- Spam protection (Akismet, CleanTalk) runs before this hook. A submission it flags as spam is saved as a spam entry, with the password, before the snippet runs. Turn spam protection off for the login form, or add a [`fluentform/insert_response_data`](/hooks/filters/submission/#fluentform_insert_response_data) filter that removes `password` from the values that get saved. The snippet reads the raw submission, so it still gets the password.
- `wp_send_json()` with an `errors` array and status `423` returns the same shape as a validation error, so the message shows under the named field, or in the error list below the form when the form's error placement is set to stack.
- `wp_authenticate()` accepts an email or a username and runs WordPress's `authenticate` filters, so login-security plugins that hook in there still apply.
- `wp_validate_redirect()` only allows redirects to your own site (and hosts allowed by the `allowed_redirect_hosts` filter).
