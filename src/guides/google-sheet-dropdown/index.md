# Load Dropdown Options from a Google Sheet

<Badge type="tip" vertical="top" text="Guide" />

Fill a Dropdown field's options from a column in a Google Sheet. New rows in the sheet show up in the form without editing it.

## 1. Publish the sheet as CSV

In Google Sheets, open **File → Share → Publish to web**, pick the sheet, choose **Comma-separated values (.csv)**, and copy the link. The first row must hold the column names.

## 2. Add the code

Add this to your theme's `functions.php` or a code snippets plugin.

```php
add_filter('fluentform/rendering_field_data_select', function ($data, $form) {
    $targetFormId = 3;
    $targetFieldName = 'dropdown';
    $csvUrl = 'https://docs.google.com/spreadsheets/d/e/YOUR_SHEET_ID/pub?output=csv';
    $columnName = 'Players';

    if ($form->id != $targetFormId) {
        return $data;
    }

    if (\FluentForm\Framework\Helpers\ArrayHelper::get($data, 'attributes.name') !== $targetFieldName) {
        return $data;
    }

    $cacheKey = 'ff_sheet_options_' . md5($csvUrl . $columnName);
    $options = get_transient($cacheKey);

    if ($options === false) {
        $options = [];
        $response = wp_remote_get($csvUrl, ['timeout' => 10]);

        if (!is_wp_error($response) && wp_remote_retrieve_response_code($response) === 200) {
            $lines = preg_split('/\r\n|\r|\n/', trim(wp_remote_retrieve_body($response)));
            $headers = str_getcsv(array_shift($lines));
            $index = array_search($columnName, $headers, true);

            if ($index !== false) {
                foreach ($lines as $line) {
                    $row = str_getcsv($line);
                    $value = isset($row[$index]) ? trim($row[$index]) : '';
                    if ($value !== '') {
                        $options[$value] = [
                            'label'      => $value,
                            'value'      => $value,
                            'calc_value' => '',
                        ];
                    }
                }
            }
        }

        $options = array_values($options);
        set_transient($cacheKey, $options, 10 * MINUTE_IN_SECONDS);
    }

    $data['settings']['advanced_options'] = array_merge(
        \FluentForm\Framework\Helpers\ArrayHelper::get($data, 'settings.advanced_options', []),
        $options
    );

    return $data;
}, 10, 2);
```

Change these values:

| Variable | What to set |
| --- | --- |
| `$targetFormId` | The form's ID. |
| `$targetFieldName` | The Dropdown field's name attribute. The first Dropdown on a form is `dropdown` by default. |
| `$csvUrl` | The published CSV link from step 1. |
| `$columnName` | The column whose values become the options. |

## How it works

- [`fluentform/rendering_field_data_{element}`](/hooks/filters/settings/#_fluentform_rendering_field_data______elementName) runs each time a field of that element renders. A Dropdown's element is `select`.
- The same filter runs while Fluent Forms validates the submission, so the sheet's values are accepted as valid choices.
- Options from the sheet are added after the options set in the editor. Duplicate values in the sheet appear once.
- The options are cached for 10 minutes so the sheet isn't fetched on every page view. Change the time in `set_transient()`, or call `delete_transient()` with the same key to refresh at once.
- If the sheet can't be fetched, the field keeps the options set in the editor. The failed fetch is cached too, so the snippet tries again after the same 10 minutes.
