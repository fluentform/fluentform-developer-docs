# The `$form` Object

<Badge type="tip" vertical="top" text="Reference" />

Most hooks pass the form as `$form`. It is a row from the `fluentform_forms` table, usually as a [`Form` model](/database/models/form/), and holds the form's title, fields and status.

```php
$form->id;          // 12
$form->title;       // 'Contact Form'
$form->form_fields; // the field definitions as a JSON string
```

## Columns

| Property | Type | Description |
| --- | --- | --- |
| `id` | int | Form ID. |
| `title` | string | Form title. |
| `status` | string | `published` or `unpublished`. |
| `appearance_settings` | string\|null | Not used by current versions. |
| `form_fields` | string | All fields, the submit button and step settings as JSON. |
| `has_payment` | int | `1` when the form has payment fields. |
| `type` | string\|null | `form`, or `post` for Post Creation forms (Pro). A conversational form is marked by the `is_conversion_form` form meta (`yes`), not by this column; use `Helper::isConversionForm($formId)`. |
| `conditions` | string\|null | Not used by current versions. |
| `created_by` | int | ID of the user who created the form. |
| `created_at` | string | Creation time, `Y-m-d H:i:s`. |
| `updated_at` | string | Last update time, `Y-m-d H:i:s`. |

## Properties added while rendering

When Fluent Forms renders a form, it adds these properties. `fields` and `settings` are set before [`fluentform/rendering_form`](/hooks/filters/form/#fluentform_rendering_form) runs; `instance_css_class` and `instance_index` are set after it, so only later render hooks see them.

| Property | Type | Description |
| --- | --- | --- |
| `fields` | array | `form_fields` decoded. `fields['fields']` holds the inputs, `fields['submitButton']` the submit button, and `fields['stepsWrapper']` the step settings of a multi-step form. |
| `settings` | array | The form's `formSettings` meta (confirmation, restrictions, layout). |
| `instance_css_class` | string | CSS class of this instance on the page. |
| `instance_index` | int | Position of this instance among the forms on the page. |

These properties are not set everywhere. In other hooks, decode the columns yourself:

```php
$fields = json_decode($form->form_fields, true);
$settings = \FluentForm\App\Helpers\Helper::getFormMeta($form->id, 'formSettings', []);
```

## Settings

`formSettings` is stored in the `fluentform_form_meta` table. A new form starts with these defaults; `layout` comes from **Global Settings** instead when it has been saved there:

```php
[
    'confirmation' => [
        'redirectTo'           => 'samePage', // samePage, customPage or customUrl
        'messageToShow'        => 'Thank you for your message. We will get in touch with you shortly',
        'customPage'           => null,
        'samePageFormBehavior' => 'hide_form', // hide_form or reset_form
        'customUrl'            => null,
    ],
    'restrictions' => [
        'limitNumberOfEntries' => ['enabled' => false, 'numberOfEntries' => null, 'period' => 'total', 'limitReachedMsg' => '…'],
        'scheduleForm'         => ['enabled' => false, 'start' => null, 'end' => null, 'selectedDays' => null, 'pendingMsg' => '…', 'expiredMsg' => '…'],
        'requireLogin'         => ['enabled' => false, 'requireLoginMsg' => '…'],
        'denyEmptySubmission'  => ['enabled' => false, 'message' => '…'],
        'restrictForm'         => ['enabled' => false, 'fields' => ['ip' => […], 'country' => […], 'keywords' => […]]],
    ],
    'layout' => [
        'labelPlacement'        => 'top',
        'helpMessagePlacement'  => 'with_label',
        'errorMessagePlacement' => 'inline',
        'cssClassName'          => '',
        'asteriskPlacement'     => 'asterisk-right',
    ],
    'delete_entry_on_submission'      => 'no',
    'conv_form_per_step_save'         => false,
    'conv_form_resume_from_last_step' => false,
]
```

Change the defaults with [`fluentform/forms_default_settings`](/hooks/filters/form/#fluentform_forms_default_settings) and [`fluentform/create_default_settings`](/hooks/filters/form/#fluentform_create_default_settings). The defaults are built in `app/Models/Form.php` (`getFormsDefaultSettings()`).

## See also

- [Form model](/database/models/form/) for queries and relationships.
- [PHP API](/php-api/) to read a form's inputs, labels and settings.
- [Submission data](/guides/submission-data/) for the entry that a submission saves.
