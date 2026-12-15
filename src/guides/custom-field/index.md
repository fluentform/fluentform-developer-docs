# Create a Custom Field

<Badge type="tip" vertical="top" text="Guide" />

Add your own field to the form editor by extending the `BaseFieldManager` class. This guide builds a **Confirm Input** field: the user picks a target field, such as an Email field, and the form fails when the two values don't match. The check runs in the browser while the visitor types and again on the server after submission.

For every method and filter the class wires up, see the [`BaseFieldManager` class reference](/api/classes/base-field-manager/). The class is located in `app/Services/FormBuilder/BaseFieldManager.php`.

## How a custom field works

When you create an instance of a `BaseFieldManager` subclass, its constructor registers the field with Fluent Forms:

| Hook | What it does for your field |
|------|-----------------------------|
| [`fluentform/editor_components`](/hooks/filters/form/#fluentform_editor_components) | Adds the field from `getComponent()` to the editor's field list. |
| [`fluentform/editor_element_settings_placement`](/hooks/filters/form/#fluentform_editor_element_settings_placement) | Tells the editor which settings to show in the General and Advanced sections. |
| `fluentform/editor_element_search_tags` | Adds your search tags to the editor's field search. |
| [`fluentform/render_item_{element}`](/hooks/actions/form/#fluentform_render_item___item_element_) | Calls your `render()` method to print the field on the form. |
| `fluentform/form_input_types` | Marks the field as an input, so its value is saved with the entry. |
| `fluentform/supported_conditional_fields` | Lets other fields use this field in conditional logic. |
| [`fluentform/editor_element_customization_settings`](/hooks/filters/miscellaneous/#fluentform_editor_element_customization_settings) | Adds the controls from `getEditorCustomizationSettings()` to the editor's settings controls. |

You write the parts that are specific to your field: its structure, its settings, its HTML, and its validation.

## Step 1: Create the class

Create `ConfirmField.php` in your plugin and extend `BaseFieldManager`. The parent constructor takes four arguments.

```php
<?php

defined('ABSPATH') || exit;

use FluentForm\App\Services\FormBuilder\BaseFieldManager;
use FluentForm\App\Services\FormBuilder\Components\Text;
use FluentForm\Framework\Helpers\ArrayHelper;

class ConfirmField extends BaseFieldManager
{
    public function __construct()
    {
        parent::__construct(
            'confirm_field',
            __('Confirm Input', 'my-plugin'),
            ['confirm', 'match', 'check'],
            'general'
        );

        add_filter('fluentform/validate_input_item_' . $this->key, [$this, 'validate'], 10, 5);
    }
}
```

| Argument | Description |
|----------|-------------|
| `$key` | Unique element key. It is the field's `element` value, and it is part of every per-field hook name, such as `fluentform/validate_input_item_confirm_field`. |
| `$title` | The field name shown in the editor. |
| `$tags` | Search words for the editor's field search. |
| `$position` | The editor group the field appears in: `general`, `advanced`, `container` or `payments`. Defaults to `advanced`. |

## Step 2: Describe the field with `getComponent()`

`getComponent()` returns the field's full structure. The editor uses it as the starting state of every new instance of the field, and `render()` receives the saved version of the same array.

```php
public function getComponent()
{
    return [
        'index'          => 16,
        'element'        => $this->key,
        'attributes'     => [
            'name'        => $this->key,
            'class'       => '',
            'value'       => '',
            'type'        => 'text',
            'placeholder' => '',
        ],
        'settings'       => [
            'container_class'    => '',
            'label'              => $this->title,
            'admin_field_label'  => '',
            'label_placement'    => '',
            'help_message'       => '',
            'target_input'       => '',
            'error_message'      => __('The values do not match.', 'my-plugin'),
            'validate_on_change' => 'no',
            'validation_rules'   => [
                'required' => [
                    'value'   => false,
                    'message' => __('This field is required', 'my-plugin'),
                ],
            ],
            'conditional_logics' => [],
        ],
        'editor_options' => [
            'title'      => $this->title,
            'icon_class' => 'ff-edit-text',
            'template'   => 'inputText',
        ],
    ];
}
```

| Key | Description |
|-----|-------------|
| `index` | Kept for consistency with the core fields. It doesn't change the position: a custom field is appended to the end of its group. |
| `element` | Must equal `$this->key`. |
| `attributes` | HTML attributes of the input. `name` is the default name attribute; the editor makes it unique when the field is added twice. |
| `settings` | Every setting the field stores, with its default value. A setting only shows in the editor if its key is here or in `attributes`. |
| `editor_options.title` | Title shown in the editor sidebar. |
| `editor_options.icon_class` | Icon in the field list, for example `ff-edit-text`, `ff-edit-email` or `ff-edit-tint`. |
| `editor_options.template` | The Vue template that draws the field's preview on the editor canvas, for example `inputText`, `inputTextarea`, `select` or `inputCheckbox`. The templates are in `resources/assets/admin/components/templates/`. |

The three settings `target_input`, `error_message` and `validate_on_change` are new. You add their controls in Step 4.

## Step 3: Pick the built-in settings

`getGeneralEditorElements()` and `getAdvancedEditorElements()` return the setting keys to show in the **General** and **Advanced Options** sections of the field's sidebar. Each key must also exist in the component's `settings` or `attributes`.

By default the parent class returns:

- General: `label`, `admin_field_label`, `placeholder`, `label_placement`, `validation_rules`
- Advanced: `name`, `help_message`, `container_class`, `class`, `autocomplete`, `conditional_logics`

Override them to change the list:

```php
public function getGeneralEditorElements()
{
    return [
        'label',
        'admin_field_label',
        'placeholder',
        'label_placement',
        'validation_rules',
    ];
}

public function getAdvancedEditorElements()
{
    return [
        'name',
        'help_message',
        'container_class',
        'class',
        'conditional_logics',
    ];
}
```

The built-in setting controls are defined in [`app/Services/FormBuilder/ElementCustomization.php`](https://github.com/fluentform/fluentform/blob/main/app/Services/FormBuilder/ElementCustomization.php). Each entry there is a key you can list here, such as `value`, `maxlength`, `is_unique` or `help_message`.

## Step 4: Add your own setting controls

`generalEditorElement()` and `advancedEditorElement()` return extra controls for keys that have no built-in control. They are shown after the built-in settings of the same section.

```php
public function generalEditorElement()
{
    return [
        'target_input'       => [
            'template'  => 'inputText',
            'label'     => __('Target Field Name', 'my-plugin'),
            'help_text' => __('Name attribute of the field this value must match, for example email.', 'my-plugin'),
        ],
        'error_message'      => [
            'template' => 'inputText',
            'label'    => __('Error Message', 'my-plugin'),
        ],
        'validate_on_change' => [
            'template'  => 'inputYesNoCheckBox',
            'label'     => __('Validate while typing', 'my-plugin'),
            'help_text' => __('Show the error before the form is submitted.', 'my-plugin'),
        ],
    ];
}
```

Each control is an array with these keys:

| Key | Description |
|-----|-------------|
| `template` | The control to draw. Common ones: `inputText`, `inputTextarea`, `inputNumber`, `inputYesNoCheckBox` (stores `yes` / `no`), `inputCheckbox`, `radio`, `radioButton`, `select`, `inputColor`. |
| `label` | Control label. |
| `help_text` | Tooltip next to the label. Optional. |
| `options` | For `select`, `radio`, `radioButton` and `inputCheckbox`: a list of `['value' => ..., 'label' => ...]` items. |
| `dependency` | Optional. Shows the control only when another value matches, for example `['depends_on' => 'settings/validate_on_change', 'value' => 'yes', 'operator' => '==']`. |

The value is saved in `settings.{key}`, or in `attributes.{key}` when that key exists in `attributes`. Look at the entries in `ElementCustomization.php` for the keys each template supports.

To change a built-in control for all fields, use the [`fluentform/editor_element_customization_settings`](/hooks/filters/miscellaneous/#fluentform_editor_element_customization_settings) filter. Inside your class you can also return new controls from `getEditorCustomizationSettings()`; they are merged into the same list.

## Step 5: Render the field

`render($data, $form)` prints the field's HTML. `$data` is the saved component, with the values set in the editor. The field is a text input, so the example reuses the core `Text` component, which builds the label, wrapper, help message and error container. That markup is what conditional logic and the error messages rely on.

```php
public function render($data, $form)
{
    $data['attributes']['id'] = $this->makeElementId($data, $form);

    $this->pushScripts($data, $form);

    (new Text())->compile($data, $form);
}
```

`render()` is called from an action, so print the HTML; the return value is ignored. `Text::compile()` prints the field itself.

For a field with custom markup, build the input yourself and wrap it with the helpers from the parent `BaseComponent` class, as the Pro Color Picker field does in `fluentformpro/src/Components/ColorPicker.php`:

| Method | Description |
|--------|-------------|
| `makeElementId($data, $form)` | Returns the input's `id`, unique per form instance. |
| `buildAttributes($attributes, $form)` | Turns an attributes array into an escaped attribute string. |
| `buildElementMarkup($elMarkup, $data, $form)` | Wraps the input with the label, help message and wrapper classes. |
| `extractValueFromAttributes(&$data)` | Removes `attributes.value` and returns it. |
| `extractDynamicValues($data, $form)` | Resolves `settings.dynamic_default_value` into a list of default values, for choice fields. |

## Step 6: Add the browser check

This script runs when **Validate while typing** is on. It compares the two values after the visitor stops typing and shows the saved error message under the field.

```php
private function pushScripts($data, $form)
{
    if ('yes' !== ArrayHelper::get($data, 'settings.validate_on_change')) {
        return;
    }

    add_action('wp_footer', function () use ($data, $form) {
        $config = [
            'form'    => 'form.' . $form->instance_css_class,
            'input'   => '#' . $data['attributes']['id'],
            'target'  => ArrayHelper::get($data, 'settings.target_input'),
            'message' => ArrayHelper::get($data, 'settings.error_message'),
        ];
        ?>
        <script type="text/javascript">
            jQuery(function ($) {
                var config = <?php echo wp_json_encode($config); ?>;
                var $form = $(config.form);
                var $input = $form.find(config.input);
                var timer = null;

                $input.on('keyup', function () {
                    clearTimeout(timer);
                    timer = setTimeout(function () {
                        var $target = $form.find('[name="' + config.target + '"]');
                        var $group = $input.closest('.ff-el-group');
                        var $content = $input.closest('.ff-el-input--content');

                        $content.find('div.error').remove();
                        $group.removeClass('ff-el-is-error');

                        if ($input.val() !== $target.val()) {
                            $group.addClass('ff-el-is-error');
                            $content.append($('<div/>', {'class': 'error text-danger'}).text(config.message));
                        }
                    }, 600);
                });
            });
        </script>
        <?php
    }, 999);
}
```

`$form->instance_css_class` is the class of this form instance, so the script works when the same form is on the page twice. `wp_json_encode()` keeps the saved settings safe inside the script.

## Step 7: Validate on the server

The browser check is only a convenience. The [`fluentform/validate_input_item_{element}`](/hooks/filters/form/#_fluentform_validate_input_item______field__element__) filter you added in the constructor runs on every submission.

```php
public function validate($error, $field, $formData, $fields, $form)
{
    $confirmName = ArrayHelper::get($field, 'raw.attributes.name');
    $targetName = ArrayHelper::get($field, 'raw.settings.target_input');
    $message = ArrayHelper::get($field, 'raw.settings.error_message');

    if (!$targetName) {
        return $error;
    }

    if (ArrayHelper::get($formData, $confirmName) !== ArrayHelper::get($formData, $targetName)) {
        return [$message];
    }

    return $error;
}
```

| Argument | Description |
|----------|-------------|
| `$error` | The current error for this field: empty, a message string, or an array of messages. |
| `$field` | The parsed field. `$field['name']` is the input name and `$field['raw']` is the saved component from `getComponent()`. |
| `$formData` | All submitted values, keyed by name attribute. |
| `$fields` | All parsed fields of the form. |
| `$form` | The form object. |
| `$errors` | Errors already found by the standard validation rules, keyed by input name. Register the filter with `10, 6` to receive it. |

Return the error unchanged to accept the value, or a message (or array of messages) to reject it.

## Step 8: Load the field

Create the field on the [`fluentform/loaded`](/hooks/actions/plugin-init/#fluentform_loaded) action. Load the class file inside the callback too: `BaseFieldManager` only exists once Fluent Forms has loaded.

```php
add_action('fluentform/loaded', function () {
    require_once __DIR__ . '/ConfirmField.php';

    new ConfirmField();
});
```

Open the form editor. **Confirm Input** is now in the **General Fields** group. Add an Email field and a Confirm Input field, set **Target Field Name** to the Email field's name attribute (for example `email`), and save the form.

## Optional: Format the value in entries and emails

When your field stores an array or a code that needs a readable form, use the [`fluentform/response_render_{element}`](/hooks/filters/form/#_fluentform_response_render______field__element__) filter. It changes how the value is shown in entries, emails and integrations.

```php
add_filter('fluentform/response_render_confirm_field', function ($response, $field, $formId, $isHtml) {
    return is_array($response) ? implode(', ', $response) : $response;
}, 10, 4);
```

## Notes

- Conversational forms only list the core fields they support. Custom fields appear in regular forms.
- More real examples live in Fluent Forms Pro: `fluentformpro/src/Components/` holds fields such as `ColorPicker.php`, `PhoneField.php` and `RangeSliderField.php`, all built on `BaseFieldManager`.
- The core field structures are in `app/Services/FormBuilder/DefaultElements.php`. Copy the shape of a core field that is close to yours.
