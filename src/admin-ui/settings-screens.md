---
title: Settings Screens
description: Add a screen to a form's settings or to Global Settings in the Fluent Forms admin.
---

# Settings Screens

<Badge type="tip" vertical="top" text="Fluent Forms Core" /> <Badge type="warning" vertical="top" text="Added in %RELEASE_7%" />

An add-on adds a screen to a form's settings, or to Global Settings, with one record. The record gives the sidebar row and the screen behind it, so there is nothing to match up by hand.

| Sidebar | `hooks.<name>` | Hook name | Screen URL |
| --- | --- | --- | --- |
| A form's settings | `formScreens` | `fluentform_admin_form_screens` | `#/form-settings/x/<key>` |
| Global Settings | `settingsScreens` | `fluentform_admin_settings_screens` | `#/settings/x/<key>` |

This page assumes your module is already loaded. See [Load your module](/admin-ui/#_1-load-your-module).

## Register a screen

```js
import { addAction, hooks } from '@fluentform/hooks';
import { h } from '@fluentform/vue';
import { FfButton, toastError, toastSuccess } from '@fluentform/ui';

const AcmeSettings = {
    name: 'AcmeSettings',
    props: ['formId', 'surface'],
    data() {
        return { saving: false };
    },
    methods: {
        async save() {
            this.saving = true;

            try {
                await wp.apiFetch({ path: '/acme/v1/settings', method: 'POST', data: { form_id: this.formId } });
                toastSuccess('Settings saved');
            } catch (error) {
                toastError(error.message);
            } finally {
                this.saving = false;
            }
        },
    },
    render() {
        return h('div', { style: 'padding: 20px' }, [
            h('p', `Acme settings for form ${this.formId}`),
            h(FfButton, { variant: 'primary', disabled: this.saving, onClick: this.save }, { default: () => 'Save' }),
        ]);
    },
};

addAction(hooks.formScreens, 'acme', (registrar) => {
    registrar.add({ key: 'acme', title: 'Acme', component: AcmeSettings });
});

addAction(hooks.settingsScreens, 'acme', (registrar) => {
    registrar.add({ key: 'acme', title: 'Acme', component: AcmeSettings });
});
```

The same component can serve both sidebars: `surface` tells it which one it is on.

## Record fields

| Field | Required | Description |
| --- | --- | --- |
| `key` | yes | `a-z`, `0-9`, `_` and `-`, unique on its sidebar. Also the screen's URL. |
| `component` | yes | Your Vue component. Give it a `name`; an unnamed one still renders, but the console reports it. |
| `title` | for a new row | The row's label. |
| `order` | no | A number that sorts your rows among each other, lowest first. Default `100`, ties sorted by title. It does not move a row past core rows. |
| `parent` | no | Form settings only. The group to put the row under: `responses`, `appearance`, `security`, `privacy`, or `sharing` (conversational forms only). See below. |
| `icon` | no | The row's icon: a glyph name or an imported icon component. See [Icons](#icons). |
| `iconUrl` | no | The row's icon as your own SVG file. See [Icons](#icons). |
| `apiVersion` | no | `1`. Any other value refuses the record. |

**Where a form settings row goes.** Without `parent`, or with a value that can't hold the row, the row goes under **Integrations & Add-ons**. That includes `sharing` on a classic form. The same goes for `payment_settings`, `quiz_settings` and `submission_rules` while the form shows that group's own screen; on a form without it, the group keeps the row.

**Refused records.** `add()` refuses, and logs, a record with a bad or duplicate `key`, no `component`, no `title` on a new row, or a wrong `apiVersion`. A core screen's key is refused too: a core screen can't be replaced.

## Props

Your component receives:

| Prop | Description |
| --- | --- |
| `screenKey` | Your record's `key`. |
| `surface` | `form` or `global`. |
| `formId` | The form's ID, or `0` in Global Settings. |
| `appVars` | The admin's page data, the same as `this.$appVars`. |
| `apiVersion` | The API version this build serves, `1`. |

Declare the props you use. Undeclared ones fall through as HTML attributes, as in any Vue component.

## Saving

The core Save button is hidden on your screen, so your screen owns its own Save.

- Save to your own REST route with `wp.apiFetch`, and list `wp-api-fetch` as a dependency when you enqueue. It sends the REST nonce, retries once with a fresh nonce when the page's nonce has expired, and rejects on any reply that isn't 2xx, so a 403 or 500 reaches your `catch`.
- Report the result with `toastSuccess` and `toastError` from `@fluentform/ui` (also `toastWarning` and `toastInfo`), the same toast the admin uses. With the Options API you can call `this.$toast.success(message)` and `this.$toast.error(message)` instead.
- Check the permission on the server, in your route's `permission_callback`. Hiding a screen is not access control.

## Moving a PHP screen to Vue

If your add-on already adds a row in PHP, with `fluentform/form_settings_menu` or a Global Settings custom link, the admin shows that row as a link to its PHP page.

Register a screen whose `key` matches that row, and the row opens your Vue screen in place instead. A form settings row matches by its array key in `fluentform/form_settings_menu`, or by its `hash`. The row keeps its own title, so `title` is optional.

```js
// Your PHP already adds $menus['acme_settings'] in fluentform/form_settings_menu.
addAction(hooks.formScreens, 'acme', (registrar) => {
    registrar.add({ key: 'acme_settings', component: AcmeSettings });
});
```

This lets you ship the Vue screen without moving the row. Sites before %RELEASE_7% keep the PHP page.

## Errors

A screen that throws while rendering is replaced by an error notice, and the rest of the admin keeps working. The notice links to the PHP page only for a row you took over from PHP; a new row has no PHP page to link.

## Icons

A record may carry `icon` or `iconUrl`. The icon shows on a Global Settings row, and on a top-level row you took over on either sidebar. A new row in form settings always sits under a group, and those rows have no icon.

```js
import { Timer } from '@fluentform/element-plus-icons';

registrar.add({ key: 'acme-insights', title: 'Acme Insights', component: AcmeScreen, icon: 'line-chart-line' });
registrar.add({ key: 'acme-health', title: 'Acme Health', component: AcmeScreen, iconUrl: ACME_URL + 'assets/health.svg' });
registrar.add({ key: 'acme-timing', title: 'Acme Timing', component: AcmeScreen, icon: Timer });
```

- **A name** (`icon: 'line-chart-line'`) picks a glyph from the admin's own set. It must match `a-z`, `0-9` and `-`. A name the set doesn't know renders an empty box, so check it in the sidebar.
- **Your own file** (`iconUrl`) is an absolute `https:` URL, or `http:` on the site's own origin. It is painted as a mask in the row's colour, so a square, single-colour SVG drawn on a 20 or 24 grid follows hover and dark mode like ours. Inline SVG markup is not accepted.
- **A component** (`icon: Timer`) renders in the row's 20px box with `fill: currentColor`. The import map can't tree-shake, so the first add-on to import from `@fluentform/element-plus-icons` loads the whole icon chunk, about 44 KB gzipped, on every admin page. Prefer a name or your own file unless your screen imports that chunk anyway.

If more than one is given, the component wins, then `iconUrl`, then the name. A malformed value is logged and ignored: the screen still registers, with the default icon.
