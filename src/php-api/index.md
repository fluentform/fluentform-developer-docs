# PHP API

<Badge type="tip" vertical="top" text="PHP API" />

`fluentFormApi()` gives you read access to forms, form settings, entries and payment records from your own PHP code. Use it inside WordPress (a plugin, a theme, a hook callback). To read or change data from outside WordPress, use the [REST API](/api/endpoints/). For custom queries, use the [database models](/database/models/).

## Getting an API instance

```php
$formApi = fluentFormApi('forms');
$submissionApi = fluentFormApi('submissions');
```

`fluentFormApi($module = 'forms')` accepts two modules:

| Module | Returns |
|--------|---------|
| `'forms'` (default) | `FluentForm\App\Api\Form` |
| `'submissions'` | `FluentForm\App\Api\Submission` |

Any other name throws an `\Exception` ("No Module found with name ..."). The function is defined in `boot/globals.php`.

::: warning No permission checks
These are internal PHP calls. They do not check capabilities or nonces, and most methods return data for any form or entry ID you pass. The only exception is `forms()`, which limits the list to the forms a "specific forms" manager is allowed to see. If you expose the results (a shortcode, an AJAX handler, a REST route), check the current user's permissions yourself first.
:::

## Forms

This class is located in `app/Api/Form.php`.

### `forms($atts = [], $withFields = false)`

Gets a paginated list of forms with counts and admin URLs.

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$atts['search']` | string | `''` | Matches the form ID or title. |
| `$atts['status']` | string | `'all'` | `'published'`, `'unpublished'` or `'all'`. |
| `$atts['filter_by']` | string | `'all'` | `'published'`, `'unpublished'`, `'post'`, `'is_payment'`, `'conv_form'`, `'step_form'` or `'all'`. |
| `$atts['date_range']` | array | `[]` | `['2026-01-01', '2026-01-31']`. Filters on the form's creation date. |
| `$atts['sort_column']` | string | `'id'` | `id`, `title`, `status`, `type`, `created_at`, `updated_at`, `total_Submissions` or `total_views`. Anything else sorts by `id`. |
| `$atts['sort_by']` | string | `'DESC'` | `'ASC'` or `'DESC'`. |
| `$atts['per_page']` | int | `10` | Forms per page. |
| `$atts['page']` | int | `1` | Page number. |
| `$withFields` | bool | `false` | Keep the raw `form_fields` JSON on each form. |

**Returns** an array:

```php
[
    'current_page' => 1,
    'per_page'     => 10,
    'from'         => 1,
    'to'           => 10,
    'last_page'    => 5,
    'total'        => 48,
    'data'         => [ /* form objects */ ],
]
```

Each form object holds the `fluentform_forms` columns plus `preview_url`, `edit_url`, `settings_url`, `appearance_url`, `integrations_url`, `entries_url`, `analytics_url`, `settings_label`, `total_views`, `total_Submissions` (trashed entries excluded), `unread_count`, `conversion`, `has_fields` and `deletion_entry_count`. Conversational forms also get `conversion_preview`.

If the current user is a "specific forms" manager, only their assigned forms are listed.

```php
$result = fluentFormApi('forms')->forms([
    'search'   => 'Contact',
    'status'   => 'published',
    'per_page' => 20,
]);

foreach ($result['data'] as $form) {
    echo $form->title . ': ' . $form->total_Submissions;
}
```

### `find($formId)`

Gets one form by ID.

| Argument | Type | Description |
|----------|------|-------------|
| `$formId` | int | The form ID. |

**Returns** a `FluentForm\App\Models\Form` model, or `null` if no form has that ID.

```php
$form = fluentFormApi('forms')->find(5);

if ($form) {
    echo $form->title;
}
```

### `form($form)`

Gets a [form properties](#form-properties) object for reading a form's fields, settings and counts.

| Argument | Type | Description |
|----------|------|-------------|
| `$form` | int\|object | A form ID or a form object. |

**Returns** a `FluentForm\App\Api\FormProperties` instance. It does not check that the form exists; with an unknown ID the instance wraps `null`, and its methods return empty results and raise PHP warnings. Call `find()` first if the ID may be wrong.

```php
$formProps = fluentFormApi('forms')->form(5);
```

### `entryInstance($form)`

Gets an [entries](#entries) object for reading a form's entries.

| Argument | Type | Description |
|----------|------|-------------|
| `$form` | int\|object | A form ID or a form object. |

**Returns** a `FluentForm\App\Api\Entry` instance. Like `form()`, it does not check that the form exists.

```php
$entryApi = fluentFormApi('forms')->entryInstance(5);
```

## Form properties

This class is located in `app/Api/FormProperties.php`. Get an instance with `fluentFormApi('forms')->form($formId)`.

### `inputs($with = ['admin_label', 'raw'])`

Gets the form's input fields, keyed by input name.

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$with` | array | `['admin_label', 'raw']` | Extra keys to include for each field. Accepted values: `'admin_label'`, `'label'`, `'raw'`, `'options'`, `'advanced_options'`, `'settings'`, `'attributes'`, `'rules'`. |

**Returns** an array. Each item has `element` plus the keys you asked for. `raw` is the field's full editor JSON.

```php
$inputs = fluentFormApi('forms')->form(5)->inputs(['admin_label']);
// ['email' => ['element' => 'input_email', 'admin_label' => 'Email'], ...]
```

### `labels()`

Gets the admin label of each input.

**Returns** an array of `input_name => label`.

```php
$labels = fluentFormApi('forms')->form(5)->labels();
// ['email' => 'Email', 'names' => 'Name']
```

### `fields()`

Gets the form's field structure as saved by the editor.

**Returns** the decoded `form_fields` JSON as an array (usually with `fields` and `submitButton` keys).

```php
$fields = fluentFormApi('forms')->form(5)->fields();
```

### `settings()`

Gets the form's settings (confirmation, restrictions, layout and so on).

**Returns** the `formSettings` meta as an array, or an empty array.

```php
$settings = fluentFormApi('forms')->form(5)->settings();
$confirmation = $settings['confirmation'] ?? [];
```

### `emailNotifications()`

Gets the form's email notifications.

**Returns** an array of `['id' => metaId, 'settings' => [...]]` items. The array is empty when the form has none.

```php
foreach (fluentFormApi('forms')->form(5)->emailNotifications() as $notification) {
    echo $notification['settings']['name'];
}
```

### `meta($metaName, $default = false)`

Gets one form meta value.

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$metaName` | string | | The meta key, for example `'_custom_form_css'` or `'_custom_form_js'`. |
| `$default` | mixed | `false` | Returned when the key is not set. |

**Returns** the value. JSON values are decoded to arrays; other values come back as stored.

```php
$css = fluentFormApi('forms')->form(5)->meta('_custom_form_css', '');
```

### `renderable()`

Checks whether the form can be shown right now.

**Returns** `['status' => bool, 'message' => string]`. It starts from `status => true` and passes the result through the `fluentform/is_form_renderable` filter. Fluent Forms' own handler on that filter refuses unpublished forms, and checks scheduling, the login requirement and the entry limit only when the form object carries its settings in `$form->settings`. A form loaded by ID or with `find()` doesn't, so load the settings onto it first:

```php
$formApi = fluentFormApi('forms');
$form = $formApi->find(5);
$form->settings = $formApi->form($form)->settings();

$check = $formApi->form($form)->renderable();

if (!$check['status']) {
    echo esc_html($check['message']);
}
```

### `conversionRate()`

Gets the form's conversion rate as a percentage (submissions / views, rounded up).

**Returns** a number. It reads `total_Submissions` and `total_views` from the form object, which only the objects returned by `forms()` carry. For a form loaded with `find()` or an ID, it returns `0`.

```php
$list = fluentFormApi('forms')->forms(['per_page' => 5]);
$rate = fluentFormApi('forms')->form($list['data'][0])->conversionRate();
```

### `submissionCount()`

Gets the number of entries, not counting trashed ones.

**Returns** an int.

```php
$count = fluentFormApi('forms')->form(5)->submissionCount();
```

### `viewCount()`

Gets the number of form views.

**Returns** an int, or `0` when no views are recorded.

```php
$views = fluentFormApi('forms')->form(5)->viewCount();
```

### `unreadCount()`

Gets the number of entries with the `unread` status.

**Returns** an int.

```php
$unread = fluentFormApi('forms')->form(5)->unreadCount();
```

### Reading form columns

Any column of the form row can be read as a property.

**Returns** the value, or `null` if the property does not exist.

```php
$formProps = fluentFormApi('forms')->form(5);
echo $formProps->title;
echo $formProps->status;
```

## Entries

This class is located in `app/Api/Entry.php`. Get an instance with `fluentFormApi('forms')->entryInstance($formId)`. Every method is limited to that form's entries.

### `entries($atts = [], $includeFormats = false)`

Gets a paginated list of the form's entries.

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$atts['per_page']` | int | `10` | Entries per page. |
| `$atts['page']` | int | `1` | Page number. |
| `$atts['search']` | string | `''` | Matches the entry ID, response data, status or created date. |
| `$atts['sort_type']` | string | `'DESC'` | Sort by entry ID, `'ASC'` or `'DESC'`. |
| `$atts['entry_type']` | string | `'all'` | An entry status such as `'unread'`, `'read'` or `'trashed'`, or `'all'`. `'all'` includes trashed entries. |
| `$includeFormats` | bool | `false` | Add `user_inputs` (formatted, readable values) to each entry. |

**Returns** an array with `current_page`, `per_page`, `from`, `to`, `last_page`, `total` and `data`. `data` is a collection of `Submission` models with `response` decoded to an array.

`total` and `last_page` are only correct on page 1. On later pages they come back as `0`, so read them from the first page.

```php
$result = fluentFormApi('forms')->entryInstance(5)->entries([
    'per_page'   => 20,
    'entry_type' => 'unread',
], true);

foreach ($result['data'] as $entry) {
    $email = $entry->response['email'] ?? '';
}
```

### `entry($entryId, $includeFormats = false)`

Gets one entry of the form by entry ID.

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$entryId` | int | | The entry ID. |
| `$includeFormats` | bool | `false` | Add user details and field labels, and run the `fluentform/find_submission` filter. |

**Returns** `null` if the entry does not exist or belongs to another form. Otherwise an array:

- `$includeFormats = false`: `['submission' => Submission]`. `response` is decoded to an array.
- `$includeFormats = true`: `['submission' => Submission, 'labels' => [...]]`. `response` is decoded to an object (`stdClass`), and `submission->user` holds `name`, `email`, `ID` and `permalink` when the entry has a user.

In both cases `submission->user_inputs` holds the formatted value of each field.

```php
$result = fluentFormApi('forms')->entryInstance(5)->entry(120, true);

if ($result) {
    $submission = $result['submission'];
    $labels = $result['labels'];
}
```

### `entryBySerial($serialNumber, $includeFormats = false)`

Gets one entry of the form by its serial number (the per-form entry number shown in the admin).

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$serialNumber` | int | | The entry's serial number. |
| `$includeFormats` | bool | `false` | Same as in `entry()`. |

**Returns** the same shape as `entry()`, or `null`.

```php
$result = fluentFormApi('forms')->entryInstance(5)->entryBySerial(3);
```

### `getFormattedEntry($submission, $includeFormats = false)`

Formats a `Submission` model you already loaded. `entry()` and `entryBySerial()` use it.

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$submission` | Submission\|null | | The entry to format. |
| `$includeFormats` | bool | `false` | Same as in `entry()`. |

**Returns** the same shape as `entry()`, or `null` when `$submission` is empty.

```php
$submission = \FluentForm\App\Models\Submission::find(120);
$result = fluentFormApi('forms')->entryInstance($submission->form_id)->getFormattedEntry($submission);
```

### `report($statuses = [...])`

Gets the data for the form's visual report: answer counts for choice fields, plus browser and device counts.

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$statuses` | array | `['read', 'unread', 'unapproved', 'approved', 'declined', 'unconfirmed', 'confirmed']` | Entry statuses to count. |

**Returns** an array with `report_items`, `total_entries`, `browsers` and `devices`.

```php
$report = fluentFormApi('forms')->entryInstance(5)->report(['read', 'unread']);
echo $report['total_entries'];
```

## Submissions

This class is located in `app/Api/Submission.php`. Get an instance with `fluentFormApi('submissions')`. It works across all forms and also reads payment transactions and subscriptions.

### `get($args = [])`

Gets a paginated list of entries across forms.

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$args['per_page']` | int | `10` | Entries per page. |
| `$args['page']` | int | `1` | Page number. |
| `$args['search']` | string | `''` | Matches the entry ID, response data, status or created date. |
| `$args['form_ids']` | array | `[]` | Limit to these form IDs. Empty means all forms. |
| `$args['sort_type']` | string | `'DESC'` | Sort by entry ID, `'ASC'` or `'DESC'`. |
| `$args['entry_type']` | string | `'all'` | An entry status, or `'all'`. `'all'` includes trashed entries. |
| `$args['user_id']` | int\|false | `false` | Limit to entries by this WordPress user. |

**Returns** the same paginated shape as `entries()`. `response` is decoded to an array. As with `entries()`, `total` and `last_page` are only correct on page 1.

```php
$result = fluentFormApi('submissions')->get([
    'form_ids' => [5, 7],
    'user_id'  => get_current_user_id(),
]);
```

### `find($submissionId)`

Gets one entry by ID, from any form.

| Argument | Type | Description |
|----------|------|-------------|
| `$submissionId` | int | The entry ID. |

**Returns** a `Submission` model with `response` decoded to an object (`stdClass`). It does not handle a missing ID: on PHP 8 it throws an `Error`, and on PHP 7.4 it raises a warning and returns an empty object. Check that the entry exists first:

```php
use FluentForm\App\Models\Submission;

if (Submission::where('id', 120)->exists()) {
    $submission = fluentFormApi('submissions')->find(120);
    echo esc_html($submission->response->email);
}
```

### `transactions($columnValue, $column = 'submission_id')`

Gets the payment transactions where a column matches a value.

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$columnValue` | mixed | | The value to match. |
| `$column` | string | `'submission_id'` | A `fluentform_transactions` column. It is used in the query as given, so pass a fixed column name. |

**Returns** a collection of `Transaction` models (empty when none match).

```php
$transactions = fluentFormApi('submissions')->transactions(120);
```

### `transaction($columnValue, $column = 'id')`

Gets the first payment transaction where a column matches a value.

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$columnValue` | mixed | | The value to match. |
| `$column` | string | `'id'` | A `fluentform_transactions` column, for example `'charge_id'`. Pass a fixed column name. |

**Returns** a `Transaction` model, or `null`.

```php
$transaction = fluentFormApi('submissions')->transaction('pi_123', 'charge_id');
```

### `transactionsBySubmissionId($submissionId)`

Gets the transactions of one entry.

**Returns** a collection of `Transaction` models.

```php
$transactions = fluentFormApi('submissions')->transactionsBySubmissionId(120);
```

### `transactionsBySubscriptionId($subscriptionId)`

Gets the transactions of one subscription, newest first.

**Returns** a collection of `Transaction` models.

```php
$transactions = fluentFormApi('submissions')->transactionsBySubscriptionId(14);
```

### `transactionsByUserId($userId = false, $args = [])`

Gets the transactions of entries that belong to a user, newest first.

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$userId` | int\|false | `false` | The WordPress user ID. Defaults to the current user. |
| `$args['transaction_types']` | array | `[]` | For example `['onetime', 'subscription']`. Empty means all. |
| `$args['statuses']` | array | `[]` | Transaction statuses, for example `['paid']`. Empty means all. |
| `$args['grouped']` | bool | `false` | Group by entry. |

**Returns** a collection of `Transaction` models, or an empty array when there is no user.

Ownership comes from the entry's `user_id`, not the transaction row.

```php
$payments = fluentFormApi('submissions')->transactionsByUserId(false, [
    'statuses' => ['paid'],
]);
```

### `subscriptions($submissionId, $withTransactions = false)`

Gets the subscriptions of one entry.

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$submissionId` | int | | The entry ID. |
| `$withTransactions` | bool | `false` | Add a `transactions` collection to each subscription. |

**Returns** a collection of `Subscription` models.

```php
$subscriptions = fluentFormApi('submissions')->subscriptions(120, true);
```

### `getSubscription($subscriptionId, $withTransactions = false)`

Gets one subscription by ID.

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$subscriptionId` | int | | The subscription ID. |
| `$withTransactions` | bool | `false` | Add a `transactions` collection. |

**Returns** a `Subscription` model, or `false` if it does not exist.

```php
$subscription = fluentFormApi('submissions')->getSubscription(14, true);
```

### `subscriptionsByUserId($userId = false, $args = [])`

Gets the subscriptions of a user's entries, newest first.

| Argument | Type | Default | Description |
|----------|------|---------|-------------|
| `$userId` | int\|false | `false` | The WordPress user ID. Defaults to the current user. |
| `$args['statuses']` | array | `[]` | Subscription statuses, for example `['active']`. Empty means all. |
| `$args['form_title']` | bool | `false` | Add the form's `title` to each subscription. |

**Returns** a collection of `Subscription` models, each with a `currency` taken from its entry. Returns an empty array when there is no user or the user has no subscription entries.

```php
$subscriptions = fluentFormApi('submissions')->subscriptionsByUserId(false, [
    'statuses'   => ['active'],
    'form_title' => true,
]);
```
