# Conversational Filters

<Badge type="tip" vertical="top" text="Filter Hooks" /> <Badge type="warning" vertical="top" text="4 Filters" />

<explain-block title="fluentform/conversational_extra_inputs">

**Parameters**

- `$inputs` — see source
- `$formId` — see source

**Usage**

```php
add_filter('fluentform/conversational_extra_inputs', function ($inputs, $formId) {
    return $inputs;
}, 10, 2);
```

**Reference**

`return apply_filters('fluentform/conversational_extra_inputs', $inputs, $formId);`

This filter is located in `app/Services/FluentConversational/Classes/Form.php` (line 685).

</explain-block>

<explain-block title="fluentform/conversational_field_types">

**Parameters**

- `$fieldTypes` — see source

**Usage**

```php
add_filter('fluentform/conversational_field_types', function ($fieldTypes) {
    return $fieldTypes;
}, 10, 1);
```

**Reference**

`return apply_filters('fluentform/conversational_field_types', $fieldTypes);`

This filter is located in `app/Services/FluentConversational/Classes/Converter/Converter.php` (line 990).

</explain-block>

<explain-block title="fluentform/conversational_form_address_gmap_api_key">

**Parameters**

- `$value` — see source

**Usage**

```php
add_filter('fluentform/conversational_form_address_gmap_api_key', function ($value) {
    return $value;
}, 10, 1);
```

**Reference**

`$question['GmapApiKey'] = apply_filters('fluentform/conversational_form_address_gmap_api_key', '');`

This filter is located in `app/Services/FluentConversational/Classes/Converter/Converter.php` (line 137).

</explain-block>

<explain-block title="fluentform/conversational_style_presets">

<Badge type="warning" vertical="top" text="Added in %RELEASE_7%" />

**Description**

Style presets offered on a conversational form's Appearance screen. Fluent Forms Pro adds its own; without Pro the list is empty and no preset gallery shows.

**Parameters**

- `$presets` (array) Each with `value` (a unique key), `label`, and `design`: `background_color`, `question_color`, `answer_color`, `button_color`, `button_text_color`, `background_image` (URL or `''`) and `background_brightness` (-100 to 100)

**Usage**

```php
add_filter('fluentform/conversational_style_presets', function ($presets) {
    $presets[] = [
        'value'  => 'acme-brand',
        'label'  => __('Acme Brand', 'acme'),
        'design' => [
            'background_color'      => '#FFFFFF',
            'question_color'        => '#1F2937',
            'answer_color'          => '#E11D48',
            'button_color'          => '#E11D48',
            'button_text_color'     => '#FFFFFF',
            'background_image'      => '',
            'background_brightness' => 0,
        ],
    ];

    return $presets;
});
```

**Reference**

`apply_filters('fluentform/conversational_style_presets', []);`

This filter is located in `FluentForm\App\Services\ModernAdmin\FormSettingsPage::appearance()`.

</explain-block>
