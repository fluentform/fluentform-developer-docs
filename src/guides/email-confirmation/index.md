# Email Confirmation Field

<Badge type="tip" vertical="top" text="Guide" />

Ask for the email address twice and fail the submission when the two values don't match.

Add two Email fields to the form. By default the first one's name attribute is `email` and the second one's is `email_1`; check them under **Advanced Options → Name Attribute** in the editor.

```php
add_filter('fluentform/validate_input_item_input_email', function ($error, $field, $formData, $fields, $form) {
    $targetFormId = 8;
    $emailField = 'email';
    $confirmField = 'email_1';

    if ($form->id != $targetFormId || $field['name'] !== $confirmField) {
        return $error;
    }

    $email = isset($formData[$emailField]) ? trim($formData[$emailField]) : '';
    $confirm = isset($formData[$confirmField]) ? trim($formData[$confirmField]) : '';

    if (strcasecmp($email, $confirm) !== 0) {
        return ['The email addresses do not match.'];
    }

    return $error;
}, 10, 5);
```

The check runs only for the confirmation field, so the error shows under that field once.

## Confirm a password

The same pattern works for Password fields. Their element is `input_password`, and the default name attributes are `password` and `password_1`:

```php
add_filter('fluentform/validate_input_item_input_password', function ($error, $field, $formData, $fields, $form) {
    if ($form->id != 8 || $field['name'] !== 'password_1') {
        return $error;
    }

    if (($formData['password'] ?? '') !== ($formData['password_1'] ?? '')) {
        return ['The passwords do not match.'];
    }

    return $error;
}, 10, 5);
```

See [`fluentform/validate_input_item_{element}`](/hooks/filters/form/#_fluentform_validate_input_item______field__element__) for the filter's arguments.
