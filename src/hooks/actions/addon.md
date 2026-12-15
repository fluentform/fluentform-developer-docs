# Addon Hooks

<Badge type="tip" vertical="top" text="Action Hooks" /> <Badge type="warning" vertical="top" text="2 Hooks" />

These hooks fire during addon page rendering and management.

<explain-block title="fluentform/addons_page_render_{$current_menu_item}" classic>

::: warning Fallback only from %RELEASE_7%
From %RELEASE_7%, this hook draws an add-on screen only on its PHP page, which the admin links to until the add-on registers a Vue screen. This fallback is deprecated. See the [%RELEASE_7% upgrade guide](/upgrade-guide/%RELEASE_7%/).
:::


**Description**

This action runs before rendering any addon page , for example PDF addon.

**Usage**

```php
add_action('fluentform/addons_page_render_{$current_menu_item}', function() {
   // Do your stuff here
}, 10, 0);
```

**Note:** `$current_menu_item` is dynamic addon item. Replace `$current_menu_item` with your addon menu item key.

**Reference**

`do_action('fluentform/addons_page_render_' . $current_menu_item);`

This hook is located in `fluentform/app/Views/admin/addons/index.php`.

</explain-block>

<explain-block title="fluentform/addons_page_render_fluentform_pdf_settings" classic>

::: warning Fallback only from %RELEASE_7%
From %RELEASE_7%, this hook draws an add-on screen only on its PHP page, which the admin links to until the add-on registers a Vue screen. This fallback is deprecated. See the [%RELEASE_7% upgrade guide](/upgrade-guide/%RELEASE_7%/).
:::


**Description**

This action runs when register  PDF addon page after installed FluentForm PDF.

**Usage:**
```php 
add_action('fluentform/addons_page_render_fluentform_pdf_settings', function() {
   // Do whatever you want when rendering pdf addon page
}, 10, 0);
```

**Reference**

`do_action('fluentform/addons_page_render_fluentform_pdf_settings');`

This action is located in `fluentform/app/Views/admin/addons/pdf_promo.php`

</explain-block>
