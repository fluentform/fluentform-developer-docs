# Add a Custom SmartCode to the Editor

<Badge type="tip" vertical="top" text="Guide" />

SmartCodes are placeholders such as `{user.display_name}` or `{embed_post.post_title}` that Fluent Forms swaps for real values. This guide adds your own SmartCode, lists it in the editor's SmartCode menus, and gives it a value.

SmartCodes are resolved in two places, each with its own filter:

| Where the SmartCode is used | When it is resolved | Value filter |
|-----------------------------|---------------------|--------------|
| Form fields: default value, label, placeholder, help text, Custom HTML | When the form is shown | [`fluentform/editor_shortcode_callback_{name}`](/hooks/filters/miscellaneous/#_fluentform_editor_shortcode_callback______handler) |
| Email notifications, confirmation messages, integration feeds, PDF and other after-submit text | After the form is submitted | [`fluentform/shortcode_parser_callback_{name}`](/hooks/filters/miscellaneous/#_fluentform_shortcode_parser_callback______key) |

Register the filter for each place you want the SmartCode to work.

## Complete example

This adds `{my_form_title}`. In a field it shows the form's title. In an email it shows the form's title and the entry's serial number.

```php
add_filter('fluentform/editor_shortcodes', function ($smartCodes) {
    $smartCodes[0]['shortcodes']['{my_form_title}'] = __('Form Title (custom)', 'my-plugin');

    return $smartCodes;
});

add_filter('fluentform/all_editor_shortcodes', function ($groups, $form) {
    $groups[] = [
        'title'      => __('My Plugin', 'my-plugin'),
        'shortcodes' => [
            '{my_form_title}' => __('Form Title (custom)', 'my-plugin'),
        ],
    ];

    return $groups;
}, 10, 2);

add_filter('fluentform/editor_shortcode_callback_my_form_title', function ($value, $form) {
    return esc_html($form->title);
}, 10, 2);

add_filter('fluentform/shortcode_parser_callback_my_form_title', function ($value, $parser) {
    $form = $parser::getForm();
    $entry = $parser::getEntry();

    return $form->title . ' #' . $entry->serial_number;
}, 10, 2);
```

The sections below explain each filter.

## Step 1: List the SmartCode in the form editor

The [`fluentform/editor_shortcodes`](/hooks/filters/settings/#fluentform_editor_shortcodes) filter controls the SmartCode menu next to a field's **Default Value** and other field settings in the form editor.

```php
add_filter('fluentform/editor_shortcodes', function ($smartCodes) {
    $smartCodes[0]['shortcodes']['{my_form_title}'] = __('Form Title (custom)', 'my-plugin');

    return $smartCodes;
});
```

`$smartCodes` is a list of groups. Each group has a `title` and a `shortcodes` map of `{code}` to menu label. The first group, `$smartCodes[0]`, is **General SmartCodes**. Add your code there, or append your own group:

```php
$smartCodes[] = [
    'title'      => __('My Plugin', 'my-plugin'),
    'shortcodes' => [
        '{my_form_title}' => __('Form Title (custom)', 'my-plugin'),
    ],
];
```

## Step 2: List the SmartCode in form settings

Email notifications, confirmation messages and integration feeds use a separate list. Add your code to it with [`fluentform/all_editor_shortcodes`](/hooks/filters/settings/#fluentform_all_editor_shortcodes):

```php
add_filter('fluentform/all_editor_shortcodes', function ($groups, $form) {
    $groups[] = [
        'title'      => __('My Plugin', 'my-plugin'),
        'shortcodes' => [
            '{my_form_title}' => __('Form Title (custom)', 'my-plugin'),
        ],
    ];

    return $groups;
}, 10, 2);
```

`$groups` uses the same group shape as Step 1. The second argument can be the form ID or the form object, so don't rely on it being an object.

[`fluentform/form_settings_smartcodes`](/hooks/filters/settings/#fluentform_form_settings_smartcodes) changes the same list and always receives the form object.

Listing a SmartCode only adds it to the menus. Users can also type it by hand. The value comes from the filters in Steps 3 and 4.

## Step 3: Give the SmartCode a value in form fields

When a form is shown, Fluent Forms looks for every `{...}` code in the form's HTML and calls [`fluentform/editor_shortcode_callback_{name}`](/hooks/filters/miscellaneous/#_fluentform_editor_shortcode_callback______handler) for codes it doesn't know. `{name}` is the code without braces.

```php
add_filter('fluentform/editor_shortcode_callback_my_form_title', function ($value, $form) {
    return esc_html($form->title);
}, 10, 2);
```

| Argument | Description |
|----------|-------------|
| `$value` | The code itself, for example `{my_form_title}`. Return it unchanged to leave the code as is. |
| `$form` | The form object being shown. |

- Return a string or a number. Arrays and objects are skipped and the code stays in place.
- The value is placed into the form's HTML without escaping, so escape it yourself with `esc_html()`.
- The value is resolved each time the form is rendered. On a cached page every visitor sees the cached value.

## Step 4: Give the SmartCode a value after submission

After a submission, email notifications, confirmations and integration feeds resolve their SmartCodes with the submission's data. Codes Fluent Forms doesn't know go to [`fluentform/shortcode_parser_callback_{name}`](/hooks/filters/miscellaneous/#_fluentform_shortcode_parser_callback______key):

```php
add_filter('fluentform/shortcode_parser_callback_my_form_title', function ($value, $parser) {
    $form = $parser::getForm();
    $entry = $parser::getEntry();

    return $form->title . ' #' . $entry->serial_number;
}, 10, 2);
```

| Argument | Description |
|----------|-------------|
| `$value` | The code itself, for example `{my_form_title}`. |
| `$parser` | The `FluentForm\App\Services\FormBuilder\ShortCodeParser` instance. |

The parser has static methods to read the current submission:

| Method | Returns |
|--------|---------|
| `$parser::getForm()` | The form object. |
| `$parser::getEntry()` | The submission row (`id`, `form_id`, `serial_number`, `response`, `created_at`, ...). |
| `$parser::getInputs()` | The submitted values, keyed by field name. |
| `$parser::getProvider()` | The feed's meta key when a feed is parsed, for example `notifications` or `mailchimp_feeds`. Otherwise `true` or `false`. |

Return a string or a number. A falsy value, including `0` and `'0'`, prints nothing.

## SmartCodes with a dot

A code with a dot, such as `{my_plugin.city}`, is a grouped SmartCode. It goes to a group filter instead of the filters above. The group is the part before the first dot.

```php
add_filter('fluentform/editor_shortcode_callback_group_my_plugin', function ($value, $form, $parts) {
    if ('city' === $parts[0]) {
        return esc_html(get_option('my_plugin_city', ''));
    }

    return $value;
}, 10, 3);

add_filter('fluentform/smartcode_group_my_plugin', function ($property, $parser) {
    if ('city' === $property) {
        return get_option('my_plugin_city', '');
    }

    return $property;
}, 10, 2);
```

| Filter | Arguments |
|--------|-----------|
| [`fluentform/editor_shortcode_callback_group_{group}`](/hooks/filters/miscellaneous/#_fluentform_editor_shortcode_callback_group______group) | `$value` (the full code), `$form`, `$parts` (the parts after the group, split on `.`) |
| [`fluentform/smartcode_group_{group}`](/hooks/filters/miscellaneous/#_fluentform_smartcode_group______group) | `$property` (everything after the group, for example `city`), `$parser` |

In the after-submit filter, return `$property` unchanged to let the code fall through to `fluentform/shortcode_parser_callback_{name}`.

## Pick a safe name

Fluent Forms resolves some names itself before your filter runs. If your code matches one of them, your filter is never called.

**In form fields**, codes that start with these are taken: `get.`, `random_string.`, `user.`, `date.`, `embed_post.`, `cookie.`, `dynamic.`. So are the built-in codes `ip`, `http_referer`, `wp.admin_email`, `wp.site_url`, `wp.site_title`, `browser.name`, `browser.platform` and `payment_total`.

**After submission**, codes that contain these anywhere in the name are taken: `inputs.`, `labels.`, `user.`, `embed_post.`, `wp.`, `submission.`, `cookie.`, `payment.`, `random_string.`, `chat_gpt_response.`. Codes that start with `date.` or `pdf.download_link.` are taken too, and so are `admin_email`, `ip`, `browser.name`, `browser.platform`, `all_data`, `all_data_without_hidden_fields`, `http_referer` and `form_title`.

Fluent Forms Pro also uses the groups `post.` and `render_images.` and the code `quiz_result`.

A name of your own with underscores and no dot, such as `{my_plugin_country}`, is safe in both places.

## Example: Visitor's country from the server

Some hosts add GeoIP data to `$_SERVER`, for example `GEOIP_COUNTRY_NAME`. Check with your host that the variable exists.

```php
add_filter('fluentform/editor_shortcodes', function ($smartCodes) {
    $smartCodes[0]['shortcodes']['{my_geo_country}'] = __('GEO Country', 'my-plugin');

    return $smartCodes;
});

add_filter('fluentform/editor_shortcode_callback_my_geo_country', function ($value, $form) {
    if (empty($_SERVER['GEOIP_COUNTRY_NAME'])) {
        return '';
    }

    return esc_html(sanitize_text_field(wp_unslash($_SERVER['GEOIP_COUNTRY_NAME'])));
}, 10, 2);
```

Set `{my_geo_country}` as the default value of a hidden field to store the country with each entry.
