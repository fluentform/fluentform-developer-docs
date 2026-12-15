# Code Snippets

<Badge type="tip" vertical="top" text="Guide" />

Short snippets for common changes. Add them to your theme's `functions.php` or a code snippets plugin.

## Turn off the default form styles

Stop Fluent Forms from loading its default public CSS on every form:

```php
add_filter('fluentform/load_default_public', '__return_false');
```

Or only on some forms:

```php
add_filter('fluentform/load_default_public', function ($load, $form, $postId) {
    $targetFormIds = [1, 2, 3];

    if (!empty($form->id)) {
        return in_array((int) $form->id, $targetFormIds, true) ? false : $load;
    }

    $pageFormIds = $postId ? get_post_meta($postId, '_has_fluentform', true) : [];
    if (is_array($pageFormIds)) {
        unset($pageFormIds['attributes']);
        $pageFormIds = array_map('intval', $pageFormIds);

        if ($pageFormIds && !array_diff($pageFormIds, $targetFormIds)) {
            return false;
        }
    }

    return $load;
}, 10, 3);
```

The filter runs twice per page. Early in the page load it runs with an empty `$form` and the page's `$postId`; Fluent Forms then reads the form IDs it saved in the page's `_has_fluentform` meta, so the snippet turns the CSS off only when every form on the page is a target. It runs again for each form as that form renders, with `$form` set.

The stylesheet is per page, not per form: once one form on the page loads it, every form on that page gets the default styles. See [`fluentform/load_default_public`](/hooks/filters/form/#fluentform_load_default_public).

## Shuffle the fields

Keep the first two fields in place and show the rest in random order on each page load:

```php
add_filter('fluentform/rendering_form', function ($form) {
    $targetFormId = 14;
    $fixedCount = 2;
    $keepAtEnd = ['custom_submit_button', 'recaptcha', 'hcaptcha', 'turnstile'];

    if ($form->id != $targetFormId) {
        return $form;
    }

    $fields = $form->fields['fields'];
    $elements = array_column($fields, 'element');

    if (in_array('form_step', $elements, true)) {
        return $form;
    }

    $fixed = array_slice($fields, 0, $fixedCount);
    $shuffled = [];
    $last = [];

    foreach (array_slice($fields, $fixedCount) as $field) {
        if (in_array($field['element'], $keepAtEnd, true)) {
            $last[] = $field;
        } else {
            $shuffled[] = $field;
        }
    }

    shuffle($shuffled);
    $form->fields['fields'] = array_merge($fixed, $shuffled, $last);

    return $form;
});
```

- The default submit button is stored in `$form->fields['submitButton']`, outside the shuffled list. A **Custom Submit Button** and a captcha (including the one added by **Global Settings → auto-load captcha**) live in `fields['fields']`, so the snippet keeps them at the end.
- Multi-step forms are skipped: shuffling would move fields across steps and move the step breaks themselves.

See [`fluentform/rendering_form`](/hooks/filters/form/#fluentform_rendering_form).

## More guides

- [Limit email domains](/guides/limit-email-domains/)
- [Verify emails with Emailable](/guides/emailable-verification/)
- [Email confirmation field](/guides/email-confirmation/)
- [Require a strong password](/guides/strong-password/)
- [Build a login form](/guides/login-form/)
- [Load dropdown options from a Google Sheet](/guides/google-sheet-dropdown/)
- [Pretty conversational form URLs](/guides/conversational-url-slug/)
