---
title: Your Own Screen
description: Add a full screen of your own to the Fluent Forms admin with hooks.routes.
---

# Your Own Screen

<Badge type="tip" vertical="top" text="Fluent Forms Core" /> <Badge type="warning" vertical="top" text="Added in %RELEASE_7%" />

A route adds a full screen of your own to the admin, such as a report, a list or a dashboard. It opens inside the app, with no page reload.

This page assumes your module is already loaded. See [Load your module](/guides/admin-ui/#_1-load-your-module).

## Register the route

```js
import { addAction, hooks } from '@fluentform/hooks';
import AcmeReport from './AcmeReport.vue';

addAction(hooks.routes, 'acme', (registrar) => {
    registrar.add({
        path: '/acme-report',
        name: 'acme-report',
        component: AcmeReport,
        meta: {
            permission: 'fluentform_entries_viewer',
        },
    });
});
```

The callback gets a registrar, not the route list. Call `registrar.add()` once per route; it returns `true` when the route is accepted.

| Field | Required | Description |
| --- | --- | --- |
| `path` | yes | An absolute path such as `/acme-report`. Dynamic segments work as in Vue Router: `/acme-report/:id`. |
| `component` | yes | Your Vue component. |
| `name` | no | A route name, for `this.$router.push({ name })`. Prefix it with your add-on's name. |
| `meta.permission` | no | A Fluent Forms permission. A user without it is redirected before the screen renders. |
| `meta.formTopbar` | no | Shows the form's top bar, with this key's tab active. Use it for a per-form screen. |
| `meta.active` | no | The top-nav item to highlight, by its key. |

`add()` refuses, and logs, a record with no absolute `path`, with no `component`, or with a path the admin already owns.

**Pick a top-level path of your own.** The admin loads data for its own screens by path, under prefixes such as `/entries` and `/settings`. A path of your own, such as `/acme-report`, is left alone. Don't nest under a core path.

**Register at your module's top level.** Routes are collected once, before the app mounts. A route added later, for example after a `fetch`, is never seen.

::: warning `meta.permission` is a courtesy
It sends a user away before the screen loads data it can't read. It does not protect anything: your REST routes must check the permission on the server.
:::

## Link your screen from the top bar

A route has no link until you add one. Add it to the top bar on `fluentform/admin_app_nav_items`, with the route's path:

```php
add_filter('fluentform/admin_app_nav_items', function ($items) {
    $items[] = [
        'key'        => 'acme-report',
        'label'      => __('Acme Report', 'acme'),
        'route'      => '/acme-report',
        'capability' => 'fluentform_entries_viewer',
    ];

    return $items;
});
```

| Field | Required | Description |
| --- | --- | --- |
| `key` | yes | Unique in the bar. Set the route's `meta.active` to the same key to highlight the item on your screen. |
| `label` | yes | The link text. |
| `route` | `route` or `page` | Your route's path. The link opens it in place. |
| `page` | `route` or `page` | An admin page slug, for a link to a PHP page instead. |
| `inMore` | no | `true` puts the link under **More**. |
| `capability` | no | A Fluent Forms permission. The link shows only to users who hold it. |

An item with a missing or empty field is dropped, and the rest of the bar still renders. Hiding the link is not access control: your screen's data routes must still check the permission.

## Loading your data

The admin's own screen loader serves core screens only. Load your data in your component's `created()`, from your own REST route:

```vue
<template>
  <PageLayout title="Acme report">
    <FfPanel>
      <FfDataTable :columns="columns" :rows="rows" :loading="loading">
        <template #empty>
          <FfEmptyState title="No data yet" />
        </template>
      </FfDataTable>
    </FfPanel>
  </PageLayout>
</template>

<script>
import { PageLayout, FfPanel, FfDataTable, FfEmptyState, toastError } from '@fluentform/ui';

export default {
    name: 'AcmeReport',
    components: { PageLayout, FfPanel, FfDataTable, FfEmptyState },
    data() {
        return {
            columns: [
                { key: 'form', label: 'Form' },
                { key: 'total', label: 'Total', align: 'right' },
            ],
            rows: [],
            loading: true,
        };
    },
    async created() {
        try {
            this.rows = await wp.apiFetch({ path: '/acme/v1/report' });
        } catch (error) {
            toastError(error.message);
        } finally {
            this.loading = false;
        }
    },
};
</script>
```

- Use `wp.apiFetch` for your own routes, and list `wp-api-fetch` as a dependency when you enqueue. It sends the REST nonce, retries once with a fresh nonce when the page's nonce has expired, and rejects on any reply that isn't 2xx.
- `this.$rest` reaches the Fluent Forms namespace only.
- Check the permission in your route's `permission_callback`:

```php
register_rest_route('acme/v1', '/report', [
    'methods'             => 'GET',
    'callback'            => 'acme_report',
    'permission_callback' => function () {
        return \FluentForm\App\Modules\Acl\Acl::hasPermission('fluentform_entries_viewer');
    },
]);
```

## A screen for one form

A screen about one form shows the form's top bar, like Entries and Settings. Set `meta.formTopbar` to your tab's key, and read the form from `this.$appVars.form_id`:

```js
addAction(hooks.routes, 'acme', (registrar) => {
    registrar.add({
        path: '/acme-form-report',
        name: 'acme-form-report',
        component: AcmeFormReport,
        meta: {
            active: 'acme_report',
            formTopbar: 'acme_report',
            permission: 'fluentform_entries_viewer',
        },
    });
});
```

```js
export default {
    name: 'AcmeFormReport',
    computed: {
        formId() {
            return Number(this.$appVars.form_id) || 0;
        },
    },
};
```

To put your tab in the form's top bar, add it to the form menu with a `route`. The top bar is built from the form menu on the server, so this is the one place a PHP filter is still needed:

```php
add_filter('fluentform/form_admin_menu', function ($menus, $formId) {
    $menus['acme_report'] = [
        'title' => __('Acme Report', 'acme'),
        'route' => '/acme-form-report',
        'url'   => admin_url('admin.php?page=fluent_forms&form_id=' . $formId . '&route=acme_report'),
    ];

    return $menus;
}, 10, 2);
```

- The array key (`acme_report`) is the tab's key. Use the same value for `meta.formTopbar` and `meta.active`, so the tab is highlighted.
- `route` is your route's path. The tab opens it inside the app.
- `url` is the tab's PHP page link, used before 7.0. With `route` set, the admin opens your route instead.

## Worked example: Pro's Inventory screen

Fluent Forms Pro adds the per-form Inventory screen exactly this way.

The module:

```js
import { addAction, hooks } from '@fluentform/hooks';
import FormInventory from './FormInventory.vue';

addAction(hooks.routes, 'fluentformpro/form-inventory', (registrar) => {
    registrar.add({
        path: '/inventory',
        name: 'form-inventory',
        component: FormInventory,
        meta: {
            active: 'inventory_list',
            formTopbar: 'inventory_list',
            permission: 'fluentform_forms_manager',
        },
    });
});
```

The form menu entry gets `route` when the Vue screen is available:

```php
$formAdminMenus['inventory_list'] = [
    'slug'  => 'inventory_list',
    'title' => __('Inventory', 'fluentformpro'),
    'url'   => admin_url('admin.php?page=fluent_forms&form_id=' . $form_id . '&route=inventory_list'),
];

if ($this->modernScreenIsAvailable()) {
    $formAdminMenus['inventory_list']['route'] = '/inventory';
}
```

The screen loads its data from its own AJAX action, which checks the permission on the server. Pro's Partial Entries screen registers two routes the same way, a list at `/partial-entries` and a detail page at `/partial-entries/:entryId`.
