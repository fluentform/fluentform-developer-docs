# Verify Emails with Emailable

<Badge type="tip" vertical="top" text="Guide" />

Reject email addresses that [Emailable](https://emailable.com/) reports as undeliverable. You need an Emailable API key.

This uses the [`fluentform/validate_input_item_{element}`](/hooks/filters/form/#_fluentform_validate_input_item______field__element__) filter for the Email field (`input_email`).

```php
add_filter('fluentform/validate_input_item_input_email', function ($error, $field, $formData, $fields, $form) {
    $targetFormId = 140;
    $errorMessage = 'This email address does not look deliverable.';
    $apiKey = 'YOUR_EMAILABLE_API_KEY';

    if ($form->id != $targetFormId) {
        return $error;
    }

    $fieldName = $field['name'];
    if (empty($formData[$fieldName])) {
        return $error;
    }

    $url = add_query_arg([
        'email'   => rawurlencode($formData[$fieldName]),
        'api_key' => $apiKey,
    ], 'https://api.emailable.com/v1/verify');

    $request = wp_remote_get($url, ['timeout' => 10]);

    // Let the submission through if Emailable can't be reached
    if (is_wp_error($request) || wp_remote_retrieve_response_code($request) !== 200) {
        return $error;
    }

    $response = json_decode(wp_remote_retrieve_body($request), true);

    if (isset($response['state']) && $response['state'] === 'deliverable') {
        return $error;
    }

    return [$errorMessage];
}, 10, 5);
```

Change `$targetFormId`, `$errorMessage` and `$apiKey`, then add the code to your theme's `functions.php` or a code snippets plugin.

## Notes

- Keep the API key in a constant in `wp-config.php` rather than in the snippet if the code lives in a shared theme.
- Each submission makes one request to Emailable, which counts against your Emailable credits.
- Emailable also returns `risky` and `unknown` states. The snippet rejects everything except `deliverable`; allow more states if that is too strict for your form.
