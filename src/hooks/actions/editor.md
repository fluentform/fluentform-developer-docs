# Editor Hooks

<Badge type="tip" vertical="top" text="Action Hooks" /> <Badge type="warning" vertical="top" text="7 Hooks" />

These hooks fire during the form editor — initialization, asset loading, and element rendering.

<explain-block title="fluentform/after_all_entries_render" classic>

::: warning Not supported from %RELEASE_7%
From %RELEASE_7%, the admin switches screens without a page reload, so this hook doesn't run when the user moves between screens, and anything it prints sits outside the app. See the [%RELEASE_7% upgrade guide](/upgrade-guide/%RELEASE_7%/).
:::


**Description**

This action runs after rendering the all entries page.

**Usage**

```php
add_action('fluentform/after_all_entries_render', function() {
   // Do your stuff here
}, 10, 0);
```

**Reference**

`do_action('fluentform/after_all_entries_render');`

This hook is located in `fluentform/app/views/admin/all_entries.php`.

</explain-block>

<explain-block title="fluentform/after_editor_start">

**Description**

This action runs after the fluent form editor wrapper. If you need to do anything in the background you can use this action.

**Usage**

```php
add_action('fluentform/after_editor_start', function() {
   // Do your stuff here
}, 10, 0);
```

**Reference**

`do_action('fluentform/after_editor_start');`

This hook is located in `fluentform/app/Views/admin/form/editor.php`.

</explain-block>

<explain-block title="fluentform/after_no_permission">

**Description**

This action runs after rendering no permission view.

**Usage:**

```php
add_action('fluentform/after_no_permission', function() {
   // Do your stuff here
}, 10, 0);
```

**Reference**

`do_action('fluentform/after_no_permission');`

This action is located in `fluentform/app/Views/admin/no_permission.php`

</explain-block>

<explain-block title="fluentform/before_all_entries_render" classic>

::: warning Not supported from %RELEASE_7%
From %RELEASE_7%, the admin switches screens without a page reload, so this hook doesn't run when the user moves between screens, and anything it prints sits outside the app. See the [%RELEASE_7% upgrade guide](/upgrade-guide/%RELEASE_7%/).
:::


**Description**

This action runs before rendering the all entries page.

**Usage**

```php
add_action('fluentform/before_all_entries_render', function() {
   // Do your stuff here
}, 10, 0);
```

**Reference**

`do_action('fluentform/before_all_entries_render');`

This hook is located in `fluentform/app/views/admin/all_entries.php`.

</explain-block>

<explain-block title="fluentform/before_editor_start">

**Description**

This action runs before the fluent form editor in the admin panel. If you need to do anything in the background you can use this action.

**Usage**

```php
add_action('fluentform/before_editor_start', function() {
   // Do your stuff here
}, 10, 0);
```

**Reference**

`do_action('fluentform/before_editor_start');`

This hook is located in `fluentform/app/Views/admin/form/editor.php`.

</explain-block>

<explain-block title="fluentform/before_no_permission">

**Description**

This action runs before rendering no permission view.

**Usage:**

```php
add_action('fluentform/before_no_permission', function() {
   // Do your stuff here
}, 10, 0);
```

**Reference**

`do_action('fluentform/before_no_permission');`

This action is located in `fluentform/app/Views/admin/no_permission.php`

</explain-block>

<explain-block title="fluentform/editor_init">

**Description**

This action runs right after initializing the fluent form editor in the admin panel. If you need to do anything in the background you can use this action.

**Parameters**
- `$components` (array) Editor Components

**Usage**

```php
add_action('fluentform/editor_init', function($components) {
   // Do your stuff here
}, 10, 1);
```

**Reference**

`$this->app->doAction('fluentform/editor_init', $components);`

This hook is located in `fluentform/app/Modules/Component/Component.php`.

</explain-block>
