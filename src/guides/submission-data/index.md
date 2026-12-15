# Submission Data

<Badge type="tip" vertical="top" text="Reference" />

When a form is submitted, Fluent Forms builds an array for the new row in the `fluentform_submissions` table. Submission hooks such as [`fluentform/before_insert_submission`](/hooks/actions/submission/#fluentform_before_insert_submission) and [`fluentform/filter_insert_data`](/hooks/filters/submission/#fluentform_filter_insert_data) pass this array.

```php
$insertData['form_id'];    // 5
$insertData['created_at']; // '2026-12-15 10:12:34'
$response = json_decode($insertData['response'], true);
$response['email'];        // the value of the field named "email"
```

## Structure

```php
[
    'form_id'       => 5,
    'serial_number' => 12,
    'response'      => '{"names":{"first_name":"Jane","last_name":"Doe"},"email":"jane@example.com"}',
    'source_url'    => 'https://example.com/contact/',
    'user_id'       => 1,
    'browser'       => 'Chrome',
    'device'        => 'Macintosh',
    'country'       => 'US',
    'ip'            => '203.0.113.10',
    'created_at'    => '2026-12-15 10:12:34',
    'updated_at'    => '2026-12-15 10:12:34',
]
```

| Key | Type | Description |
| --- | --- | --- |
| `form_id` | int | ID of the submitted form. |
| `serial_number` | int | The entry's number within its form, one more than the form's last entry. |
| `response` | string | The submitted values as JSON, keyed by each field's name attribute. |
| `source_url` | string | The page the form was submitted from. |
| `user_id` | int | ID of the logged-in user, or `0` for a guest. |
| `browser` | string | Browser name from the user agent. |
| `device` | string | Platform from the user agent. |
| `country` | string\|null | Country code from the request headers (for example a CDN's country header), or `null` when unknown or turned off with `fluentform/disable_submission_country_detection`. |
| `ip` | string\|false | Visitor IP, or `false` when IP logging is off (`fluentform/disable_ip_logging` or the `FLUENTFROM_DISABLE_IP_LOGGING` constant). The key is removed altogether when IP logging is disabled in **Global Settings**. |
| `created_at` | string | Submission time, `Y-m-d H:i:s` in the site's timezone. |
| `updated_at` | string | Same as `created_at` on insert. |
| `status` | string | Added after `fluentform/filter_insert_data` runs, and only when spam protection flags the submission (`spam`). `fluentform/before_insert_submission` sees it; otherwise the row gets the column default, `unread`. |

## Where to change it

| Hook | What you get |
| --- | --- |
| [`fluentform/insert_response_data`](/hooks/filters/submission/#fluentform_insert_response_data) | The submitted values (the future `response`) as an array, before they are encoded. |
| [`fluentform/filter_insert_data`](/hooks/filters/submission/#fluentform_filter_insert_data) | The whole array above, just before it is saved. |
| [`fluentform/before_insert_submission`](/hooks/actions/submission/#fluentform_before_insert_submission) | The final array, the raw submitted data and the `$form`, right before the insert. |
| [`fluentform/submission_inserted`](/hooks/actions/submission/#fluentform_submission_inserted) | The new entry ID, the decoded values and the `$form`, after the insert. |

After the insert, the row also has columns such as `status`, `is_favourite` and the payment columns. See the [Submission model](/database/models/submission/) for the full table and the [submission lifecycle](/submission-lifecycle/) for the order these hooks run in.

The array is built in `app/Services/Form/SubmissionHandlerService.php` (`prepareInsertData()`).
