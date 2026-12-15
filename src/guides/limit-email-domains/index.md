# Limit Email Domains

<Badge type="tip" vertical="top" text="Guide" />

Accept submissions only from the email domains you list. Any other domain fails validation with your message.

This uses the [`fluentform/validate_input_item_{element}`](/hooks/filters/form/#_fluentform_validate_input_item______field__element__) filter for the Email field, whose element is `input_email`.

```php
add_filter('fluentform/validate_input_item_input_email', function ($error, $field, $formData, $fields, $form) {
    $targetFormId = 12;
    $acceptedDomains = ['gmail.com', 'hotmail.com', 'example.com'];
    $errorMessage = 'Please use an email address from an accepted domain.';

    if ($form->id != $targetFormId) {
        return $error;
    }

    $fieldName = $field['name'];
    if (empty($formData[$fieldName])) {
        return $error;
    }

    $parts = explode('@', strtolower(trim($formData[$fieldName])));
    $domain = array_pop($parts);

    if (!in_array($domain, $acceptedDomains, true)) {
        return [$errorMessage];
    }

    return $error;
}, 10, 5);
```

Change `$targetFormId`, `$acceptedDomains` and `$errorMessage`, then add the code to your theme's `functions.php` or a code snippets plugin.

To block a list of domains instead, flip the check to `in_array($domain, $blockedDomains, true)`.

## How it works

- The filter runs once for each Email field on the submitted form that is not hidden by conditional logic.
- Return the incoming `$error` to accept the value. Return a string or an array of strings to fail validation; the message shows under the field, or in the error list below the form when the form's error placement is set to stack.
- `$field['name']` is the field's name attribute, so the snippet works whatever the field is called.
