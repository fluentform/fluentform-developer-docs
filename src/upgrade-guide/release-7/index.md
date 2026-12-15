---
title: 'Upgrade Guide: Fluent Forms %RELEASE_7%'
description: What changes for add-ons in the Fluent Forms %RELEASE_7% admin, and what to use instead of the old page hooks.
---

# Upgrade Guide: Fluent Forms %RELEASE_7%

<Badge type="tip" vertical="top" text="Fluent Forms Core" /> <Badge type="warning" vertical="top" text="Breaking Changes" />

Fluent Forms %RELEASE_7% replaces the admin with one Vue 3 app. If your add-on prints HTML into a Fluent Forms admin page, or adds its own admin screen, review this guide.

## What changed

- **Screens switch without a page reload.** Forms, Entries, Reports, Payments, Tools, Integrations, Support and Settings are screens of one app. PHP that runs while a page renders does not run when the user moves to another screen.
- **Page hooks no longer reach the screen.** Hooks that printed HTML around a page no longer give you a place on the screen. They may still fire on the first page load, but their output sits outside the app and stays on screen when the user switches.
- **Old admin URLs redirect.** Old URLs for Fluent Forms' own screens open the matching screen in the app.
- **Add-on screens are Vue components.** An add-on loads one JavaScript module and registers its screens with `@fluentform/hooks`. See [Extending the Admin](/guides/admin-ui/).
- **PHP pages remain only as a fallback for add-on screens that haven't moved yet.** That fallback is deprecated.

## Old way → new way

| Before | Now |
| --- | --- |
| A full admin page of your own | A route: [`hooks.routes`](/guides/admin-ui/screens/) |
| A tab in a form's top bar (`fluentform/form_admin_menu` and `fluentform/form_application_view_{route}`) | A route with `meta.formTopbar`, plus `route` on your `fluentform/form_admin_menu` item. See [A screen for one form](/guides/admin-ui/screens/#a-screen-for-one-form) |
| A form settings screen (`fluentform/form_settings_menu` and `fluentform/form_settings_container_{slug}`) | [`hooks.formScreens`](/guides/admin-ui/settings-screens/). Use the row's key to take over your existing row |
| A Global Settings screen (`fluentform/global_settings_components`, `fluentform/global_settings_menu` and `fluentform/global_settings_component_{component}`) | [`hooks.settingsScreens`](/guides/admin-ui/settings-screens/) |
| An Integrations page tab (`fluentform/addons_extra_menu` and `fluentform/addons_page_render_{key}`) | [`hooks.settingsScreens`](/guides/admin-ui/settings-screens/), or a route of your own |
| A panel on the entry page (`fluentform/submission_cards`, `fluentform/submissions_widgets`) | Both still work. For a Vue panel, use the [entry page slots](/guides/admin-ui/entry-slots/) |
| A notice bar | [`fluentform/admin_app_notices`](/guides/admin-ui/#admin-notices) |
| A link in the top menu bar | [`fluentform/admin_app_nav_items`](/guides/admin-ui/screens/#link-your-screen-from-the-top-bar) |
| HTML before or after a page | Not supported. Show it inside your own screen |

## Hooks not supported from %RELEASE_7%

These hooks still exist, but from %RELEASE_7% don't rely on them: they don't run when the user switches screens, and their output can't be placed inside the app.

**Page wrappers**

- `fluentform/before_all_forms_render`, `fluentform/after_all_forms_render`
- `fluentform/before_all_entries_render`, `fluentform/after_all_entries_render`
- `fluentform/before_form_reports_render`, `fluentform/after_form_reports_render`
- `fluentform/before_tools_wrapper`, `fluentform/after_tools_wrapper`
- `fluentform/before_tools_container`, `fluentform/after_tools_container`
- `fluentform/before_documentation_wrapper`, `fluentform/after_documentation_wrapper`
- `fluentform/before_form_entry_app`, `fluentform/after_form_entry_app`

**Settings wrappers**

- `fluentform/before_global_settings_wrapper`, `fluentform/after_global_settings_wrapper`
- `fluentform/before_global_settings_option_render`, `fluentform/after_global_settings_option_render`
- `fluentform/before_form_settings_app`, `fluentform/after_form_settings_app`
- `fluentform/before_form_settings_render`, `fluentform/after_form_settings_render`

**Menus, navigation and notices**

- `fluentform/global_menu`, `fluentform/after_global_menu`, `fluentform/after_global_menu_render`
- `fluentform/after_form_navigation`, `fluentform/after_form_navigation_{route}`
- `fluentform/dashboard_notices`

**PHP screen renderers** (fallback only, see below)

- `fluentform/form_settings_container_{slug}`
- `fluentform/global_settings_component_{component}`
- `fluentform/addons_page_render_{key}`
- `fluentform/form_application_view_{route}`

## The PHP page fallback for add-on screens

An add-on that hasn't registered a Vue screen keeps working. The admin links each PHP registration to the PHP page that draws it:

| PHP registration | The admin links to |
| --- | --- |
| `fluentform/global_settings_components` with `component: 'general-integration-settings'` | A generic settings screen in the app, drawn from the field list |
| `fluentform/global_settings_components` with a `hash` | `?page=fluent_forms_settings&ff_legacy=1#<hash>` |
| `fluentform/global_settings_components` with only `query.component` | `?page=fluent_forms_settings&ff_legacy=1&component=<component>`, drawn by `fluentform/global_settings_component_<component>` |
| `fluentform/form_settings_menu` with a `route` or `hash` | The PHP form settings page, `…&sub_route=form_settings&ff_legacy=1#<route>` |
| `fluentform/form_settings_menu` with a `slug` other than `form_settings` and no `route` | `…&route=settings&sub_route=<slug>`, drawn by `fluentform/form_settings_container_<slug>` |
| `fluentform/addons_extra_menu` | `?page=fluent_forms_add_ons&sub_page=<slug>`, drawn by `fluentform/addons_page_render_<slug>` |

The user leaves the app to reach these pages, and the layout around them may change without notice. Treat the fallback as a bridge: register a Vue screen, and take over your row by its key, so it opens in place.

## Checklist

1. Load one module on `fluentform/admin_app_enqueue_scripts`. See [Load your module](/guides/admin-ui/#_1-load-your-module).
2. Import Vue, Element Plus and `@wordpress/hooks` from `@fluentform/*`. Never bundle your own copy.
3. Move each screen to a route, a settings screen or an entry slot, using the table above.
4. Remove output from the page hooks listed above, or limit it to versions before 7.0.
5. Check permissions on the server in every REST route and AJAX action your screens call.
6. Test switching between screens without reloading, and opening your screen's URL directly.
