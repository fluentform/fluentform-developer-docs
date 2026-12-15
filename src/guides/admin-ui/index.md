---
title: Extending the Admin (Vue 3)
description: How an add-on adds its own screens, settings screens and entry panels to the Fluent Forms admin.
---

# Extending the Admin (Vue 3)

<Badge type="tip" vertical="top" text="Fluent Forms Core" /> <Badge type="warning" vertical="top" text="Added in %RELEASE_7%" />

From Fluent Forms %RELEASE_7%, the admin is one Vue 3 app. Forms, Entries, Reports, Payments, Tools, Integrations, Support and Settings are screens of that app, and moving between them does not reload the page.

That changes how an add-on extends the admin:

- **PHP page hooks no longer work for the admin screens.** Hooks that printed HTML before or after a page (`fluentform/before_all_forms_render`, `fluentform/global_menu`, `fluentform/before_global_settings_wrapper` and the rest) do not run when the user switches screens. Any output they print sits outside the app. See the [%RELEASE_7% upgrade guide](/upgrade-guide/%RELEASE_7%/).
- **Add-ons register Vue components instead.** Your add-on loads one JavaScript module, and that module registers its screens with `@fluentform/hooks`.

| You want to add | Use | Guide |
| --- | --- | --- |
| A screen of your own, such as a report or a list | `hooks.routes` | [Your Own Screen](/guides/admin-ui/screens/) |
| A screen in a form's settings, or in Global Settings | `hooks.formScreens`, `hooks.settingsScreens` | [Settings Screens](/guides/admin-ui/settings-screens/) |
| A panel on the single entry page | `hooks.entryMainSlot`, `hooks.entrySidebarSlot` | [Entry Page Slots](/guides/admin-ui/entry-slots/) |
| A panel on a form's Appearance screen | `hooks.appearancePanels` | [Appearance panels](/guides/admin-ui/settings-screens/#appearance-panels) |
| A link in the top bar | `fluentform/admin_app_nav_items` (PHP) | [Link your screen from the top bar](/guides/admin-ui/screens/#link-your-screen-from-the-top-bar) |
| A license screen for your add-on | `fluentform/admin_app_addon_license_screens` (PHP) | [A license screen for your add-on](/guides/admin-ui/settings-screens/#a-license-screen-for-your-add-on) |
| A notice at the top of the admin | `fluentform/admin_app_notices` (PHP) | [Admin notices](#admin-notices) |

FluentCRM and FluentCart extend their admin the same way, so the pattern carries across the Fluent plugins.

## How an add-on loads

```mermaid
sequenceDiagram
    participant WP as WordPress
    participant Addon as Your add-on
    participant Admin as Fluent Forms admin
    WP->>Admin: Prints the import map (admin_head)
    WP->>Addon: fluentform/admin_app_enqueue_scripts
    Addon->>WP: Enqueues your module
    WP->>Admin: Enqueues the admin's own module
    Addon->>Admin: Your module registers routes, screens and slots
    Admin->>Admin: Collects routes, then mounts the app
    Admin->>Addon: Renders your components when their screen opens
```

## 1. Load your module

The only PHP an add-on needs is the code that loads its script. Enqueue it on `fluentform/admin_app_enqueue_scripts`, in the footer, and print it as a module:

```php
add_action('fluentform/admin_app_enqueue_scripts', function () {
    wp_enqueue_script(
        'acme-ff-admin',
        ACME_URL . 'dist/admin.js',
        ['wp-api-fetch'],
        ACME_VERSION,
        true
    );
});

add_filter('script_loader_tag', function ($tag, $handle) {
    if ('acme-ff-admin' !== $handle) {
        return $tag;
    }

    // Convert only the tag that loads the file, not a localized inline script before it.
    return preg_replace_callback('#<script\b[^>]*>#', function ($matches) {
        $script = $matches[0];

        if (false === strpos($script, 'src=')) {
            return $script;
        }

        $script = preg_replace('/\stype=([\'"])[^\'"]*\1/', '', $script);

        return preg_replace('/^<script\b/', '<script type="module"', $script);
    }, $tag);
}, 10, 2);
```

- The action fires on every admin screen, before the admin's own script is enqueued. It takes no arguments. It does not fire on the form editor, on an add-on's PHP page, or outside Fluent Forms.
- Load in the footer and as a module. The admin prints its import map in `admin_head`, and a module that runs before it cannot resolve `@fluentform/*`.
- Your module runs before the admin boots, so a link straight to your screen works on the first load.
- Add `wp-api-fetch` when your screens call your own REST routes. See [Loading your data](/guides/admin-ui/screens/#loading-your-data).

::: warning Localized data and modules
If you call `wp_localize_script()` on the handle, WordPress prints an inline `<script>` before yours. Leave that one as a classic script: a `var` declared inside a module is not global, so your data would disappear. The filter above changes only the tag with a `src`.
:::

## 2. Import the shared modules

The admin publishes these modules through an import map. Import them by name; do not bundle them.

| Module | What it gives you |
| --- | --- |
| `@fluentform/hooks` | `addAction`, `addFilter`, `applyFilters`, `doAction`, `removeAllActions`, and `hooks`, the names of every extension point |
| `@fluentform/vue` | The admin's Vue 3 (`h`, `ref`, `computed` and the rest) |
| `@fluentform/ui` | The admin's UI kit. See [UI kit](#ui-kit) |
| `@fluentform/element-plus` | The admin's Element Plus |
| `@fluentform/element-plus-icons` | Element Plus icons |

To share a module of your own between add-ons, add its name on `fluentform/admin_app_import_map`. Leave the `@fluentform/*` entries as they are.

```php
add_filter('fluentform/admin_app_import_map', function ($imports) {
    $imports['@acme/shared'] = plugins_url('assets/shared.js', ACME_PLUGIN_FILE);

    return $imports;
});
```

::: danger Never bundle your own Vue or `@wordpress/hooks`
A second copy is a second instance, not a bigger bundle.

- **Vue:** slots, `inject` and reactivity stop working across the boundary.
- **Element Plus:** every `<el-*>` you render loses the admin's configuration.
- **`@wordpress/hooks`:** your registrations land in a store the admin never reads, and **nothing throws**. Your screen just never appears.

Mark these modules as external in your bundler, so the imports stay as written:

```js
// vite.config.js
export default {
    build: {
        rollupOptions: {
            external: [/^@fluentform\//],
        },
    },
};
```
:::

## 3. Register your screens

Register from your module's top level, with the extension point names from `hooks`:

```js
import { addAction, addFilter, hooks } from '@fluentform/hooks';
import AcmeReport from './AcmeReport.vue';
import AcmeSettings from './AcmeSettings.vue';
import AcmeEntryCard from './AcmeEntryCard.vue';

addAction(hooks.routes, 'acme', (registrar) => {
    registrar.add({ path: '/acme-report', name: 'acme-report', component: AcmeReport });
});

addAction(hooks.formScreens, 'acme', (registrar) => {
    registrar.add({ key: 'acme', title: 'Acme', component: AcmeSettings });
});

addFilter(hooks.entrySidebarSlot, 'acme', (items) => [
    ...items,
    { key: 'acme-crm', title: 'Acme CRM', component: AcmeEntryCard },
]);
```

| `hooks.<name>` | Hook name | Kind | Read |
| --- | --- | --- | --- |
| `routes` | `fluentform_admin_routes` | action, gets a registrar | once, before the app mounts |
| `formScreens` | `fluentform_admin_form_screens` | action, gets a registrar | the first time the form settings rail is shown |
| `settingsScreens` | `fluentform_admin_settings_screens` | action, gets a registrar | the first time Global Settings is shown |
| `entryMainSlot` | `fluentform_admin_slot_entry_main` | filter, returns the items | each time an entry page renders |
| `entrySidebarSlot` | `fluentform_admin_slot_entry_sidebar` | filter, returns the items | each time an entry page renders |

Always use `hooks.<name>` rather than the string. The names use underscores, not the `fluentform/` prefix the PHP hooks use, because `@wordpress/hooks` refuses a hook name that contains a slash, without an error.

**How the admin protects itself.**

- A registrar callback never receives the core list, so forgetting to `return` breaks nothing.
- Every record is checked. A bad one is refused and logged in the browser console as `[FluentForms] <hook>: <reason>`, naming the hook.
- A callback that throws is logged, and the other add-ons' records are still used.
- A component that throws while rendering is replaced by an error notice, or hidden in a slot; the rest of the page keeps working.

**API version.** Records may carry `apiVersion: 1`. A record that asks for a version this build does not serve is refused. Leave it out unless you need to pin the version.

## UI kit

Build your screens from `@fluentform/ui` so they match the admin in light and dark mode. Don't use the admin's CSS classes: they exist only while core happens to use them.

| Group | Exports |
| --- | --- |
| Layout | `PageLayout`, `FfPanel`, `FfFormRow`, `FfListLayout`, `FfEmptyState` |
| Inputs | `FfTextInput`, `FfTextarea`, `FfToggle`, `FfSegmented`, `FfColorField`, `FfCounterInput`, `FfSliderField`, `FfMediaUploader`, `FfSearchInput`, `FfFieldLabel`, `FfHelpTip` |
| Actions | `FfButton`, `FfIconButton`, `FfConfirmPopover`, `FfAlertModal` |
| Data | `FfDataTable`, `FfPagination`, `FfColumnPicker`, `FfBadge`, `FfNotice`, `FfTooltip`, `Icon` |
| Feedback | `toastSuccess`, `toastError`, `toastWarning`, `toastInfo` |
| List state | `readListState`, `writeListState`, `readVisibleColumns`, `writeVisibleColumns`, `clampPage` |

Every component, yours included, can use these globals:

- `this.$appVars`: the admin's page data, reactive. On a form's screens, `this.$appVars.form_id` is the form.
- `this.$toast`: `success`, `error`, `warning` and `info`, each taking a message.
- `this.$can(permission)`: whether the user holds a Fluent Forms permission. Use it to hide controls; the server must still check.
- `this.$rest`: a client for the Fluent Forms REST namespace only. Call your own routes with `wp.apiFetch`.

## Admin notices

A notice printed on a PHP page hook doesn't show in the app. Register it on `fluentform/admin_app_notices`, and the admin draws it above its screens:

```php
add_filter('fluentform/admin_app_notices', function ($notices) {
    $notices['acme_setup'] = [
        'notice'     => AcmeSetupNotice::class,
        'capability' => 'fluentform_settings_manager',
    ];

    return $notices;
});

class AcmeSetupNotice
{
    public static function isEligible()
    {
        return !get_option('acme_api_key');
    }

    public static function getMessage()
    {
        return [
            'title'   => __('Finish setting up Acme', 'acme'),
            'message' => __('Add your API key to start syncing entries.', 'acme'),
            'links'   => [
                ['type' => 'link', 'btn_text' => __('Add key', 'acme'), 'href' => admin_url('admin.php?page=acme')],
                ['type' => 'snooze', 'btn_text' => __('Later', 'acme'), 'href' => ''],
                ['type' => 'dismiss', 'btn_text' => __('Dismiss', 'acme'), 'href' => ''],
            ],
        ];
    }
}
```

- **Key:** lowercase letters, numbers, `_` and `-`. A core notice's key can't be replaced.
- **`notice`:** a class with static `isEligible()` and `getMessage()`. The notice shows while `isEligible()` returns `true`.
- **`capability`:** the Fluent Forms permission needed to snooze or dismiss it.
- **`hide_on`:** optional. Screen keys to hide it on, such as `['tools']`.
- **Link types:** `link` opens `href`. `snooze` hides the notice for 15 days and `dismiss` hides it for good, for every user of the site. `review` opens `href` and hides it for good.
- **`message`** goes through `wp_kses_post()`, so basic HTML is kept.

## Security

Hiding a screen, a rail row or a slot item is not access control. Every REST route and AJAX action your screens call must check the user's Fluent Forms permission on the server, with a `permission_callback` and the `wp_rest` nonce.
