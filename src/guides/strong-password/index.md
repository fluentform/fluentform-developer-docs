# Require a Strong Password

<Badge type="tip" vertical="top" text="Guide" />

Fail the submission when the password in a user registration form is too weak. The example asks for at least 8 characters with a number, an upper-case letter, a lower-case letter and a special character.

This uses the [`fluentform/validate_input_item_{element}`](/hooks/filters/form/#_fluentform_validate_input_item______field__element__) filter for the Password field (`input_password`).

```php
add_filter('fluentform/validate_input_item_input_password', function ($error, $field, $formData, $fields, $form) {
    $targetFormId = 9;

    if ($form->id != $targetFormId) {
        return $error;
    }

    $password = isset($formData[$field['name']]) ? (string) $formData[$field['name']] : '';
    if ($password === '') {
        return $error;
    }

    $rules = [
        '/.{8,}/'        => 'Use at least 8 characters.',
        '/[0-9]/'        => 'Add at least one number.',
        '/[a-z]/'        => 'Add at least one lower-case letter.',
        '/[A-Z]/'        => 'Add at least one upper-case letter.',
        '/[^a-zA-Z0-9]/' => 'Add at least one special character.',
    ];

    foreach ($rules as $pattern => $message) {
        if (!preg_match($pattern, $password)) {
            return [$message];
        }
    }

    return $error;
}, 10, 5);
```

Change `$targetFormId` and the rules, then add the code to your theme's `functions.php` or a code snippets plugin.

## Notes

- Return the incoming `$error` when the password passes. Returning nothing clears errors other code may have added.
- Leave empty values to the field's own **Required** rule, as the snippet does.
- The snippet uses the field's own name attribute, so it works whatever the Password field is called. If the form has a confirmation Password field too, see [Email Confirmation Field](/guides/email-confirmation/#confirm-a-password).
