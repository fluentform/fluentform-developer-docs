# Integration Feed Fields API

<Badge type="tip" vertical="top" text="Guide" />

An integration built on [`IntegrationManagerController`](/api/classes/integration-manager-controller/) doesn't ship its own settings screen. Its `getSettingsFields()` method returns a list of field definitions, and Fluent Forms draws the feed editor from that list. When the user saves the feed, each value is stored under the field's `key`. On submission, your `notify()` method receives the saved values with every SmartCode already replaced.

This page lists the field components you can use and shows how they fit together. For the rest of the class (global settings, `pushIntegration()`, `notify()`), see the [class reference](/api/classes/integration-manager-controller/). The class is located in `app/Http/Controllers/IntegrationManagerController.php`.

## Complete example

A small "Acme CRM" integration that sends a contact to a remote list. To keep it short, the API key comes from a constant instead of a global settings page.

Put the class in its own file, `AcmeCrmIntegration.php`:

```php
<?php

defined('ABSPATH') || exit;

use FluentForm\App\Http\Controllers\IntegrationManagerController;
use FluentForm\Framework\Helpers\ArrayHelper;

class AcmeCrmIntegration extends IntegrationManagerController
{
    public $hasGlobalMenu = false;
    public $disableGlobalSettings = 'yes';

    public function __construct($app)
    {
        parent::__construct($app, 'Acme CRM', 'acme_crm', '_my_acme_crm_settings', 'acme_crm_feeds', 20);

        $this->description = __('Send form contacts to Acme CRM.', 'my-plugin');
        $this->logo = plugins_url('acme.png', __FILE__);

        $this->registerAdminHooks();
    }

    public function isConfigured()
    {
        return defined('ACME_CRM_API_KEY') && ACME_CRM_API_KEY;
    }

    public function pushIntegration($integrations, $formId)
    {
        $integrations[$this->integrationKey] = [
            'title'                 => $this->title . ' Integration',
            'logo'                  => $this->logo,
            'is_active'             => $this->isConfigured(),
            'configure_title'       => __('Configuration required!', 'my-plugin'),
            'global_configure_url'  => '#',
            'configure_message'     => __('Define ACME_CRM_API_KEY in wp-config.php first.', 'my-plugin'),
            'configure_button_text' => __('Set API Key', 'my-plugin'),
        ];

        return $integrations;
    }

    public function getIntegrationDefaults($settings, $formId)
    {
        return [
            'name'                   => '',
            'list_id'                => '',
            'fieldEmailAddress'      => '',
            'merge_fields'           => (object) [],
            'default_fields'         => (object) [],
            'tags'                   => '',
            'tag_ids_selection_type' => 'simple',
            'tag_routers'            => [],
            'note'                   => '',
            'conditionals'           => [
                'conditions' => [],
                'status'     => false,
                'type'       => 'all',
            ],
            'enabled'                => true,
        ];
    }

    public function getSettingsFields($settings, $formId)
    {
        return [
            'fields'              => [
                [
                    'key'         => 'name',
                    'label'       => __('Feed Name', 'my-plugin'),
                    'required'    => true,
                    'placeholder' => __('Your Feed Name', 'my-plugin'),
                    'component'   => 'text',
                ],
                [
                    'key'         => 'list_id',
                    'label'       => __('Acme List', 'my-plugin'),
                    'placeholder' => __('Select a list', 'my-plugin'),
                    'component'   => 'list_ajax_options',
                    'options'     => $this->getLists(),
                ],
                [
                    'key'                => 'merge_fields',
                    'require_list'       => true,
                    'label'              => __('Map Fields', 'my-plugin'),
                    'component'          => 'map_fields',
                    'field_label_remote' => __('Acme Field', 'my-plugin'),
                    'field_label_local'  => __('Form Field', 'my-plugin'),
                    'primary_fileds'     => [
                        [
                            'key'           => 'fieldEmailAddress',
                            'label'         => __('Email Address', 'my-plugin'),
                            'required'      => true,
                            'input_options' => 'emails',
                        ],
                    ],
                    'default_fields'     => [
                        ['name' => 'first_name', 'label' => __('First Name', 'my-plugin')],
                        ['name' => 'last_name', 'label' => __('Last Name', 'my-plugin')],
                    ],
                ],
                [
                    'key'                => 'tags',
                    'require_list'       => true,
                    'label'              => __('Tags', 'my-plugin'),
                    'component'          => 'selection_routing',
                    'simple_component'   => 'value_text',
                    'routing_input_type' => 'text',
                    'routing_key'        => 'tag_ids_selection_type',
                    'settings_key'       => 'tag_routers',
                    'labels'             => [
                        'choice_label'      => __('Enable Dynamic Tag Input', 'my-plugin'),
                        'input_label'       => '',
                        'input_placeholder' => __('Tag', 'my-plugin'),
                    ],
                    'inline_tip'         => __('Comma separated. SmartCodes are allowed.', 'my-plugin'),
                ],
                [
                    'key'          => 'note',
                    'require_list' => true,
                    'label'        => __('Note', 'my-plugin'),
                    'component'    => 'value_textarea',
                ],
                [
                    'key'          => 'conditionals',
                    'require_list' => true,
                    'label'        => __('Conditional Logics', 'my-plugin'),
                    'tips'         => __('Send the contact only when these conditions match.', 'my-plugin'),
                    'component'    => 'conditional_block',
                ],
                [
                    'key'            => 'enabled',
                    'require_list'   => true,
                    'label'          => __('Status', 'my-plugin'),
                    'component'      => 'checkbox-single',
                    'checkbox_label' => __('Enable this feed', 'my-plugin'),
                ],
            ],
            'button_require_list' => true,
            'integration_title'   => $this->title,
        ];
    }

    public function getMergeFields($list, $listId, $formId)
    {
        return [
            'company' => __('Company', 'my-plugin'),
            'phone'   => __('Phone', 'my-plugin'),
        ];
    }

    public function notify($feed, $formData, $entry, $form)
    {
        $values = $feed['processedValues'];

        $email = ArrayHelper::get($values, 'fieldEmailAddress');
        if (!is_email($email)) {
            $email = ArrayHelper::get($formData, $email);
        }

        if (!is_email($email)) {
            do_action('fluentform/integration_action_result', $feed, 'failed', __('No valid email address.', 'my-plugin'));
            return;
        }

        $contact = array_filter(array_merge(
            (array) ArrayHelper::get($values, 'default_fields', []),
            (array) ArrayHelper::get($values, 'merge_fields', [])
        ));
        $contact['email'] = $email;
        $contact['list_id'] = $values['list_id'];
        $contact['tags'] = $this->getSelectedTagIds($values, $formData, 'tags');
        $contact['note'] = $values['note'];

        // Send $contact to the Acme API here.

        do_action('fluentform/integration_action_result', $feed, 'success', __('Contact sent to Acme CRM.', 'my-plugin'));
    }

    private function getLists()
    {
        return [
            'list_1' => __('Newsletter', 'my-plugin'),
            'list_2' => __('Customers', 'my-plugin'),
        ];
    }
}
```

Then load it from your main plugin file. Require the class file inside the [`fluentform/loaded`](/hooks/actions/plugin-init/#fluentform_loaded) callback: `IntegrationManagerController` only exists once Fluent Forms has loaded.

```php
add_action('fluentform/loaded', function ($app) {
    require_once __DIR__ . '/AcmeCrmIntegration.php';

    new AcmeCrmIntegration($app);
});
```

Enable **Acme CRM** under **Fluent Forms → Integrations**. Then open a form's **Settings & Integrations → Configure Integrations** and add an Acme CRM feed.

## How the feed editor works

1. The editor asks for the feed's settings. For a new feed, your `getIntegrationDefaults()` result is used. For a saved feed, the stored values are used.
2. The editor calls `getSettingsFields($settings, $formId)` and draws a control for each entry in `fields`. `$settings` holds the current values. The editor may group related fields, and a `checkbox-single` field with the key `enabled` is shown as the feed's on/off switch, so don't rely on an exact layout.
3. When the user picks a list in a `list_ajax_options` field, the editor calls `getMergeFields($list, $listId, $formId)`. It also calls it when a saved feed with a `list_id` is opened. The fields marked `require_list` stay hidden until it returns a list.
4. On save, the values are stored under each field's `key`. The feed name is required. Use [`fluentform/save_integration_value_{integrationKey}`](/hooks/filters/integration/#_fluentform_save_integration_value______integrationName) to validate the rest.
5. On submission, enabled feeds whose conditions match are sent to `notify($feed, $formData, $entry, $form)`. `$feed['settings']` holds the saved values, and `$feed['processedValues']` holds them with every SmartCode replaced by the submitted data.

Give every field key a default in `getIntegrationDefaults()`, with the same type the component stores. The tables below list what each component stores.

## Settings list keys

`getSettingsFields()` returns an array with these keys:

| Key | Description |
|-----|-------------|
| `fields` | The list of field definitions. |
| `integration_title` | Name shown in the editor title, for example "Add New Acme CRM Integration Feed". |
| `button_require_list` | When `true`, the **Save Feed** button only shows once `getMergeFields()` has returned a list. |

## Common field keys

Every field definition can use these keys:

| Key | Description |
|-----|-------------|
| `key` | Required. The settings key the value is stored under. |
| `label` | Required. Field label. |
| `component` | Required. The component type, from the list below. |
| `required` | Shows a required marker. It is not checked on save; validate in `fluentform/save_integration_value_{integrationKey}`. |
| `placeholder` | Placeholder text, for components that have one. |
| `tips` | Help text in a tooltip next to the label. Keep it to plain text. |
| `inline_tip` | Help text shown under the control. Simple HTML such as links is allowed. |
| `require_list` | When `true`, the field stays hidden until `getMergeFields()` has returned a list. |

## Option maps

Many components take `options` as a map of value to label, and store the key. Use your real IDs or string keys, such as `'list_1'` or `101 => 'Newsletter'`. Never use a plain list with keys `0`, `1`, `2`: PHP sends it to the editor as a JSON list instead of a map, and the editor shows no options. This applies to `select`, `radio_choice`, the checkbox lists, `list_ajax_options`, `refresh`, `dropdown_many_fields`, the `select` mode of `selection_routing`, `chained_select` (`fields_options` and your AJAX response) and `map_fields` primary fields with `input_options` set to `select`.

## Components

| Component | Control | Stores |
|-----------|---------|--------|
| [`text`](#text) | Text input | string |
| [`value_text`](#value-text) | Text input with SmartCode menu | string |
| [`value_textarea`](#value-textarea) | Textarea with SmartCode menu | string |
| [`wp_editor`](#wp-editor) | Rich text editor with SmartCode menu | string (HTML) |
| [`number`](#number) | Number input | number |
| [`datetime`](#datetime) | Date and time picker | string |
| [`select`](#select) | Dropdown, single or multiple | string or array |
| [`radio_choice`](#radio-choice) | Radio buttons | string |
| [`checkbox-single`](#checkbox-single) | One checkbox | boolean |
| [`checkbox-multiple`](#checkbox-multiple) | Checkbox list with numeric keys | array of numbers |
| [`checkbox-multiple-text`](#checkbox-multiple-text) | Checkbox list with string keys | array of strings |
| [`html_info`](#html-info) | Static HTML | nothing |
| [`list_ajax_options`](#list-ajax-options) | Dropdown that loads merge fields | string, always in `list_id` |
| [`refresh`](#refresh) | Dropdown that reloads the whole settings list | string, always in `list_id` |
| [`map_fields`](#map-fields) | Table that maps remote fields to form values | see below |
| [`dropdown_label_repeater`](#dropdown-label-repeater) | Repeater of free-text label and value rows | array of `label` / `item_value` |
| [`dropdown_many_fields`](#dropdown-many-fields) | Repeater of remote field and value rows | array of `label` / `item_value` |
| [`list_select_filter`](#list-select-filter) | Dropdown filtered by another setting | string |
| [`chained_select`](#chained-select) | Several dropdowns loaded from your server | object |
| [`selection_routing`](#selection-routing) | Static value, or values chosen by conditions | see below |
| [`conditional_block`](#conditional-block) | Conditional logic builder | object |

The editor also handles `chained-ajax-fields` and `meta_plugin_mapping`. Fluent Forms Pro uses them for Airtable and User Registration; they depend on those integrations' own server code.

### text

A plain text input. The value is saved as typed; SmartCodes in it are still replaced on submission.

```php
[
    'key'         => 'name',
    'label'       => __('Feed Name', 'my-plugin'),
    'required'    => true,
    'placeholder' => __('Your Feed Name', 'my-plugin'),
    'component'   => 'text',
]
```

Add `'readonly' => true` to show a value the user can't change.

### value_text

A text input with a SmartCode menu, so users can insert form values such as `{inputs.email}`.

```php
[
    'key'       => 'subject',
    'label'     => __('Subject', 'my-plugin'),
    'component' => 'value_text',
]
```

### value_textarea

Same as `value_text`, as a textarea.

```php
[
    'key'         => 'message',
    'label'       => __('Message', 'my-plugin'),
    'placeholder' => __('SMS text', 'my-plugin'),
    'component'   => 'value_textarea',
]
```

### wp_editor

A rich text editor with a SmartCode menu. Set the height with `height` (default `200`).

```php
[
    'key'       => 'body',
    'label'     => __('Body', 'my-plugin'),
    'component' => 'wp_editor',
    'height'    => 250,
]
```

### number

A number input.

```php
[
    'key'       => 'cycle_day',
    'label'     => __('Autoresponder Day', 'my-plugin'),
    'component' => 'number',
]
```

### datetime

A date and time picker. The value is stored as an ISO 8601 date-time string in UTC, such as `2026-03-01T09:30:00.000Z`. Fluent Forms Pro's Pipedrive and Amocrm feeds use it.

```php
[
    'key'         => 'due_date',
    'label'       => __('Due Date', 'my-plugin'),
    'placeholder' => __('Pick a date', 'my-plugin'),
    'component'   => 'datetime',
]
```

### select

A dropdown. `options` is a map of value to label; the key is stored. Add `'is_multiple' => true` for a multi-select that stores an array.

```php
[
    'key'         => 'status',
    'label'       => __('Contact Status', 'my-plugin'),
    'placeholder' => __('Select a status', 'my-plugin'),
    'component'   => 'select',
    'is_multiple' => false,
    'options'     => [
        'lead'     => __('Lead', 'my-plugin'),
        'customer' => __('Customer', 'my-plugin'),
    ],
]
```

### radio_choice

Radio buttons. `options` is a map of value to label.

```php
[
    'key'       => 'double_optin',
    'label'     => __('Double Opt-in', 'my-plugin'),
    'component' => 'radio_choice',
    'options'   => [
        ''  => __('No', 'my-plugin'),
        '1' => __('Yes', 'my-plugin'),
    ],
]
```

### checkbox-single

One checkbox that stores `true` or `false`. The feed's on/off switch uses it with the key `enabled`.

```php
[
    'key'            => 'enabled',
    'label'          => __('Status', 'my-plugin'),
    'component'      => 'checkbox-single',
    'checkbox_label' => __('Enable this feed', 'my-plugin'),
]
```

### checkbox-multiple

A checkbox list. The option keys are stored as numbers, so use numeric IDs such as `12` and `15`, never the sequential keys `0`, `1`, `2` (see [Option maps](#option-maps)). Set the default to `[]`.

```php
[
    'key'       => 'group_ids',
    'label'     => __('Groups', 'my-plugin'),
    'component' => 'checkbox-multiple',
    'options'   => [
        12 => __('Group A', 'my-plugin'),
        15 => __('Group B', 'my-plugin'),
    ],
]
```

### checkbox-multiple-text

The same checkbox list, storing the option keys as strings. Use it for non-numeric keys. Fluent Forms Pro's Discord feed uses it to pick form fields.

```php
[
    'key'       => 'fields',
    'label'     => __('Input Fields', 'my-plugin'),
    'component' => 'checkbox-multiple-text',
    'options'   => [
        'email' => __('Email', 'my-plugin'),
        'phone' => __('Phone', 'my-plugin'),
    ],
]
```

### html_info

Static HTML between fields, such as a section heading. It stores nothing.

```php
[
    'key'       => 'profile_heading',
    'label'     => '',
    'component' => 'html_info',
    'html_info' => '<h3>' . esc_html__('Profile Settings', 'my-plugin') . '</h3><hr />',
]
```

### list_ajax_options

A dropdown of the remote lists. Its value is always stored in `list_id`, whatever `key` you set, so use `'key' => 'list_id'`. When the user picks a list, the editor calls `getMergeFields()` with that list ID and shows the fields marked `require_list`.

```php
[
    'key'         => 'list_id',
    'label'       => __('Acme List', 'my-plugin'),
    'placeholder' => __('Select a list', 'my-plugin'),
    'component'   => 'list_ajax_options',
    'options'     => $this->getLists(),
]
```

`getMergeFields($list, $listId, $formId)` returns a map of remote field key to label. A [`map_fields`](#map-fields) field shows one row per entry. Return `false` to keep the `require_list` fields hidden, for example when the API call fails. See the Mailchimp integration in `app/Services/Integrations/MailChimp/MailChimpIntegration.php`.

### refresh

Like `list_ajax_options`, it stores its value in `list_id`. On change, it reloads the whole settings list instead of only the merge fields, so `getSettingsFields()` can return fields for the chosen service. The request carries `serviceId` (the chosen value) and `serviceName` (the feed name).

```php
[
    'key'         => 'list_id',
    'label'       => __('Service', 'my-plugin'),
    'placeholder' => __('Select a service', 'my-plugin'),
    'required'    => true,
    'component'   => 'refresh',
    'options'     => [
        'contact' => __('Contact', 'my-plugin'),
        'lead'    => __('Lead', 'my-plugin'),
    ],
]
```

The reload replaces the editor's settings with what the server returns. Copy `serviceId` and `serviceName` back in, or the chosen service and the feed name are lost. A new feed reads its settings from `getIntegrationDefaults()`, and a saved feed from the `fluentform/get_integration_values_{integrationKey}` filter:

```php
public function __construct($app)
{
    // parent::__construct() and registerAdminHooks() as in the complete example.

    add_filter('fluentform/get_integration_values_' . $this->integrationKey, [$this, 'applyRefreshQuery'], 20, 3);
}

public function getIntegrationDefaults($settings, $formId)
{
    return $this->applyRefreshQuery([
        'name'    => '',
        'list_id' => '',
        // ... the other defaults.
    ], null, $formId);
}

public function applyRefreshQuery($settings, $feed, $formId)
{
    $serviceName = $this->app->request->get('serviceName', '');
    $serviceId = $this->app->request->get('serviceId', '');

    if ($serviceName) {
        $settings['name'] = $serviceName;
    }

    if ($serviceId) {
        $settings['list_id'] = $serviceId;
    }

    return $settings;
}

public function getSettingsFields($settings, $formId)
{
    $serviceId = ArrayHelper::get($settings, 'list_id');

    // Return the shared fields plus the fields for $serviceId.
}
```

Other unsaved edits in the feed are still reset by the reload, so put the `refresh` field first. Fluent Forms Pro's Insightly feed (`fluentformpro/src/Integrations/Insightly/Bootstrap.php`) is a full example.

### map_fields

A table that maps remote fields to form values. It has three kinds of rows:

```php
[
    'key'                => 'merge_fields',
    'require_list'       => true,
    'label'              => __('Map Fields', 'my-plugin'),
    'tips'               => __('Pick the form value for each Acme field.', 'my-plugin'),
    'component'          => 'map_fields',
    'field_label_remote' => __('Acme Field', 'my-plugin'),
    'field_label_local'  => __('Form Field', 'my-plugin'),
    'primary_fileds'     => [
        [
            'key'           => 'fieldEmailAddress',
            'label'         => __('Email Address', 'my-plugin'),
            'required'      => true,
            'input_options' => 'emails',
        ],
    ],
    'default_fields'     => [
        ['name' => 'first_name', 'label' => __('First Name', 'my-plugin'), 'required' => false],
    ],
]
```

| Row type | Defined by | Stored in |
|----------|------------|-----------|
| Primary fields | `primary_fileds` (spelled this way in the code) | `settings[{primary key}]`, for example `fieldEmailAddress` |
| Default fields | `default_fields`: a list of `name`, `label`, `required` | `settings['default_fields'][{name}]` |
| Merge fields | the result of `getMergeFields()` | `settings[{key}][{remote key}]`, for example `merge_fields['company']` |

`input_options` decides the control of a primary field:

| Value | Control | Stores |
|-------|---------|--------|
| `emails` | Dropdown of the form's Email and Hidden fields | the field's name attribute, such as `email` |
| `all` | Dropdown of all form fields | the field's name attribute |
| `select` | Dropdown of the field's own `options` | the option key |
| any other value | Text input with SmartCode menu | a value or SmartCode, such as `{inputs.email}` |

A primary field can also have `tips` and `help_text`.

`emails` and `all` store a field name, not a value. In `notify()`, read the submitted value with that name, as the complete example does for the email.

Set `default_fields` and the `key` field to `(object) []` in your defaults, so they save as objects.

### dropdown_label_repeater

A repeater of rows, each with a free-text label and a value with a SmartCode menu. Use it for key-value pairs such as custom meta. Fluent Forms Pro's User Registration feed uses it for user meta.

```php
[
    'key'            => 'custom_meta',
    'label'          => __('Custom Meta', 'my-plugin'),
    'component'      => 'dropdown_label_repeater',
    'field_label'    => __('Meta Key', 'my-plugin'),
    'value_label'    => __('Meta Value', 'my-plugin'),
    'enable_map_all' => true,
]
```

| Key | Description |
|-----|-------------|
| `field_label` | Header of the label column. Default: "Field Label". |
| `value_label` | Header of the value column. Default: "Field Value". |
| `enable_map_all` | Shows a **Map all form fields** button that adds a row for every form field. |

The value is a list of rows: `[['label' => 'meta_key', 'item_value' => '{inputs.phone}'], ...]`. Set the default to one empty row: `[['label' => '', 'item_value' => '']]`.

### dropdown_many_fields

Like `dropdown_label_repeater`, but the label column is a dropdown of the remote fields in `options`. Use it when the remote fields are known up front. Fluent Forms Pro's ClickSend and Automizy feeds use it.

```php
[
    'key'         => 'other_fields',
    'label'       => __('Other Fields', 'my-plugin'),
    'component'   => 'dropdown_many_fields',
    'remote_text' => __('Acme Field', 'my-plugin'),
    'local_text'  => __('Form Field', 'my-plugin'),
    'labels'      => [
        'remote_text' => __('Acme Field', 'my-plugin'),
        'local_text'  => __('Form Field', 'my-plugin'),
    ],
    'options'     => [
        'company' => __('Company', 'my-plugin'),
        'website' => __('Website', 'my-plugin'),
    ],
]
```

`remote_text` and `local_text` are the column headers. Set them both at the top level and inside `labels`, as shown, so every editor picks them up. The value is a list of `label` (the chosen remote key) and `item_value` rows. Set the default to `[['label' => '', 'item_value' => '']]`.

### list_select_filter

A dropdown that only shows the options that belong to the value of another setting. Fluent Forms Pro's ActiveCampaign feed uses it to show the opt-in forms of the chosen list.

```php
[
    'key'          => 'double_optin_form',
    'require_list' => true,
    'label'        => __('Double Opt-in Form', 'my-plugin'),
    'component'    => 'list_select_filter',
    'filter_by'    => 'list_id',
    'parsedType'   => 'number',
    'placeholder'  => __('Select a form', 'my-plugin'),
    'options'      => [
        ['label' => __('Signup form', 'my-plugin'), 'value' => 'item_3', 'lists' => [1, 4]],
        ['label' => __('Event form', 'my-plugin'), 'value' => 'item_7', 'lists' => [2]],
    ],
]
```

| Key | Description |
|-----|-------------|
| `filter_by` | The settings key to filter by, usually `list_id`. |
| `parsedType` | Set to `number` when `lists` holds numbers, so the `filter_by` value is converted before the match. |
| `options` | A list (not a map) of options, each with `label`, `value` and `lists`: the `filter_by` values it belongs to. |

### chained_select

A row of dropdowns whose options come from your server. Changing the primary dropdown reloads the options of the others. Fluent Forms Pro's Trello feed uses it for board, list, labels and members.

```php
[
    'key'            => 'board_config',
    'label'          => __('Board', 'my-plugin'),
    'required'       => true,
    'component'      => 'chained_select',
    'primary_key'    => 'board_id',
    'fields_options' => [
        'board_id' => [],
        'list_id'  => [],
        'labels'   => [],
    ],
    'options_labels' => [
        'board_id' => [
            'label'       => __('Board', 'my-plugin'),
            'type'        => 'select',
            'placeholder' => __('Select a board', 'my-plugin'),
        ],
        'list_id'  => [
            'label'       => __('List', 'my-plugin'),
            'type'        => 'select',
            'placeholder' => __('Select a list', 'my-plugin'),
        ],
        'labels'   => [
            'label'       => __('Labels', 'my-plugin'),
            'type'        => 'multi-select',
            'placeholder' => __('Select labels', 'my-plugin'),
        ],
    ],
    'remote_url'     => add_query_arg([
        'action'  => 'my_acme_board_config',
        'form_id' => (int) $formId,
    ], admin_url('admin-ajax.php')),
]
```

| Key | Description |
|-----|-------------|
| `primary_key` | The dropdown that reloads the others when it changes. |
| `fields_options` | One entry per dropdown, holding its options as a value-to-label map. Start them empty; your endpoint fills them. |
| `options_labels` | One entry per dropdown with `label`, `placeholder` and `type` (`select` or `multi-select`). The keys must match `fields_options`. |
| `remote_url` | An admin-ajax URL with your action and the form ID. It is called when the editor opens and when the primary dropdown changes. |

The value is an object with one key per dropdown, for example `['board_id' => '', 'list_id' => '', 'labels' => []]`. Use that as the default.

The request adds the current feed settings as `settings` and the admin nonce as `fluent_forms_admin_nonce`. Check the user's permission for that form and the nonce, then return the new options under `fields_options`:

```php
use FluentForm\App\Modules\Acl\Acl;

add_action('wp_ajax_my_acme_board_config', function () {
    $formId = Acl::verifyFormId($_REQUEST['form_id'] ?? 0);
    Acl::verify('fluentform_forms_manager', $formId);

    $settings = wp_unslash((array) ($_REQUEST['settings'] ?? []));
    $boardId = sanitize_text_field($settings['board_config']['board_id'] ?? '');

    wp_send_json_success([
        'fields_options' => [
            'board_id' => my_acme_get_boards(),
            'list_id'  => $boardId ? my_acme_get_lists($boardId) : [],
            'labels'   => $boardId ? my_acme_get_labels($boardId) : [],
        ],
    ]);
});
```

`Acl::verify()` checks the user's permission on the form and the nonce, and stops the request when either fails. Every key in the response data is copied onto the field, so you can also return other field keys.

### selection_routing

A value that is either set once (simple mode) or chosen per submission by conditions (routing mode). Users switch with a checkbox. The Mailchimp feed uses it for tags.

```php
[
    'key'                => 'tags',
    'require_list'       => true,
    'label'              => __('Tags', 'my-plugin'),
    'placeholder'        => __('Select tags', 'my-plugin'),
    'component'          => 'selection_routing',
    'simple_component'   => 'select',
    'routing_input_type' => 'select',
    'routing_key'        => 'tag_ids_selection_type',
    'settings_key'       => 'tag_routers',
    'is_multiple'        => true,
    'labels'             => [
        'choice_label'      => __('Enable Dynamic Tag Selection', 'my-plugin'),
        'input_label'       => '',
        'input_placeholder' => __('Set Tag', 'my-plugin'),
    ],
    'options'            => $this->getTags(),
]
```

| Key | Description |
|-----|-------------|
| `simple_component` | The simple-mode control: `select`, `text` or `value_text`. Its value is stored in `key`. |
| `routing_input_type` | The control for each rule's value: `select` (from `options`) or `text`. |
| `routing_key` | The settings key that holds the mode, `simple` or `routing`. |
| `settings_key` | The settings key that holds the rules. Each rule has `input_value`, `field`, `operator` and `value`. |
| `is_multiple` | Multi-select in simple mode, when `simple_component` is `select`. |
| `options` | Options for `select`, as a value-to-label map. |
| `labels` | `choice_label` (the checkbox), `input_label` and `input_placeholder` (the rule value). |

Add defaults for all three keys: `'tags' => ''` (or `[]`), `'tag_ids_selection_type' => 'simple'`, `'tag_routers' => []`.

In `notify()`, `getSelectedTagIds()` returns the value for the current submission. In simple mode it returns the `key` value. In routing mode it returns the `input_value` of every rule whose condition matches.

```php
$tags = $this->getSelectedTagIds($feed['processedValues'], $formData, 'tags');
```

The method's signature is `getSelectedTagIds($data, $inputData, $simpleKey = 'tag_ids', $routingId = 'tag_ids_selection_type', $routersKey = 'tag_routers')`. Pass your `routing_key` and `settings_key` as the last two arguments if you use other names.

### conditional_block

The conditional logic builder. Use the key `conditionals`: Fluent Forms reads that key to decide whether the feed runs for a submission.

```php
[
    'key'       => 'conditionals',
    'label'     => __('Conditional Logics', 'my-plugin'),
    'tips'      => __('Send data only when these conditions match.', 'my-plugin'),
    'component' => 'conditional_block',
]
```

The default must be `['conditions' => [], 'status' => false, 'type' => 'all']`.

Turning conditional logic on for a feed needs Fluent Forms Pro. Without Pro, the builder shows an upgrade notice instead of the on/off switch, and the feed runs for every submission.

## Related hooks

- [`fluentform/get_integration_defaults_{integrationKey}`](/hooks/filters/integration/#_fluentform_get_integration_defaults______integrationName): default settings of a new feed.
- [`fluentform/get_integration_settings_fields_{integrationKey}`](/hooks/filters/integration/#fluentform_get_integration_settings_fields_): the field list.
- [`fluentform/get_integration_merge_fields_{integrationKey}`](/hooks/filters/integration/#_fluentform_get_integration_merge_fields______integrationName): the merge fields of a list.
- [`fluentform/save_integration_value_{integrationKey}`](/hooks/filters/integration/#_fluentform_save_integration_value______integrationName): validate or change values before they are saved.
- [`fluentform/notifying_async_{integrationKey}`](/hooks/filters/integration/#_fluentform_notifying_async______integrationKey): return `false` to run `notify()` during the submission instead of in the background. This makes errors in `notify()` easier to see while you build the integration.
- [`fluentform/integration_action_result`](/hooks/actions/integration/#fluentform_integration_action_result): record the feed's result (`success` or `failed`, with a note) in its API log. It only writes when the feed run has a log entry: background runs always do, and runs during the submission do when `fluentform/notifying_sync_{integrationKey}_api_logs` returns `true`.
