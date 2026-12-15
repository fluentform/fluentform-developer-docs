---
title: Entry Page Slots
description: Add your own panels to the single entry page of the Fluent Forms admin.
---

# Entry Page Slots

<Badge type="tip" vertical="top" text="Fluent Forms Core" /> <Badge type="warning" vertical="top" text="Added in %RELEASE_7%" />

A slot puts your own Vue component inside a core screen. The single entry page (`#/entries/<id>`) has two:

| `hooks.<name>` | Hook name | Where |
| --- | --- | --- |
| `entryMainSlot` | `fluentform_admin_slot_entry_main` | Main column, after the entry's cards |
| `entrySidebarSlot` | `fluentform_admin_slot_entry_sidebar` | Sidebar, after the widgets |

Both render after the output of the PHP filters `fluentform/submission_cards` and `fluentform/submissions_widgets`, which still work.

This page assumes your module is already loaded. See [Load your module](/guides/admin-ui/#_1-load-your-module).

## Add an item

Each slot is a filter. Add your items to the list and return it:

```js
import { addFilter, hooks } from '@fluentform/hooks';
import AcmeEntryPanel from './AcmeEntryPanel.vue';

addFilter(hooks.entryMainSlot, 'acme', (items) => [
    ...items,
    { key: 'acme-panel', title: 'Acme', component: AcmeEntryPanel, priority: 20, permission: 'fluentform_manage_entries' },
]);
```

| Field | Required | Description |
| --- | --- | --- |
| `key` | yes | `a-z`, `0-9`, `_` and `-`, unique in the slot. A duplicate is ignored (the first wins) and logged. |
| `component` | yes | A Vue component. Never an HTML string. |
| `title` | no | The card's heading, as plain text. Without one, the card has no heading. |
| `priority` | no | Lower renders first. Default `10`. A number, or a numeric string such as `"5"`; anything else counts as `10`. Ties keep registration order. |
| `permission` | no | A Fluent Forms permission. The item is hidden from users without it. Leave it out for an item everyone sees: a `permission` that is present but empty (`''`, `0`, `false`, `null`) hides the item. |
| `apiVersion` | no | `1`. Any other value refuses the item. |

An item that isn't an object, or lacks a valid `key` or a `component`, is skipped and logged.

**When it's read.** The filter runs when the entry page renders. A module loaded on `fluentform/admin_app_enqueue_scripts` has always registered by then.

## Props

Every item's component receives:

| Prop | Description |
| --- | --- |
| `entry` | The entry, as the `submissions/{id}` REST route returns it. Read-only. |
| `entryId` | The entry's ID. |
| `formId` | The form's ID. |
| `fields` | The form's fields. Read-only. |
| `labels` | The fields' admin labels. Read-only. |
| `orderData` | The entry's payment details, or `null`. Read-only. |
| `canManage` | Whether the user holds `fluentform_manage_entries`. |
| `reloadEntry` | A function that reloads the entry in place. See below. |

`entry`, `fields`, `labels` and `orderData` mirror the `submissions/{id}` and `submissions/resources` REST responses. Declare the props you use: undeclared ones fall through as HTML attributes.

**`reloadEntry()`** reloads the entry and its resources without a loading skeleton, so an unsaved note survives. Call it after your component changes something the page shows.

- It returns a `Promise<boolean>` and never rejects.
- `true`: fresh data was loaded.
- `false`: the reload failed, a page load took over, or the user left the page. On failure the page stays as it was, and a toast says why.
- If a newer reload replaced yours, you get that reload's result. If the page is already loading, it waits for that load.

## Looking native

Your item already sits in the page's card, in a body with 16px of padding, so add none of your own. Build its content from `@fluentform/ui`, not from the admin's CSS classes.

This sidebar item shows label and value rows, a status badge, and a button that reloads the entry. It needs no build step:

```js
import { addFilter, hooks } from '@fluentform/hooks';
import { h } from '@fluentform/vue';
import { FfBadge, FfButton, FfEmptyState, FfFormRow } from '@fluentform/ui';

const AcmeCrmCard = {
    name: 'AcmeCrmCard',
    props: ['entryId', 'reloadEntry'],
    render() {
        return h('div', { style: 'display: grid; gap: 16px' }, [
            h(FfFormRow, { label: 'Contact', stacked: true, tight: true }, {
                default: () => h('span', `Contact for entry ${this.entryId}`),
            }),
            h(FfFormRow, { label: 'Sync status', stacked: true, tight: true }, {
                default: () => h(FfBadge, { variant: 'success' }, { default: () => 'Synced' }),
            }),
            h(FfButton, { variant: 'secondary', onClick: () => this.reloadEntry() }, { default: () => 'Refresh' }),
        ]);
    },
};

const AcmeNothingSynced = {
    name: 'AcmeNothingSynced',
    render() {
        return h(FfEmptyState, { title: 'Nothing synced yet', message: 'Entries sync when the form is submitted.' });
    },
};

addFilter(hooks.entrySidebarSlot, 'acme', (items) => [
    ...items,
    { key: 'acme-crm', title: 'Acme CRM', component: AcmeCrmCard },
]);

addFilter(hooks.entryMainSlot, 'acme', (items) => [
    ...items,
    { key: 'acme-empty', title: 'Acme sync', component: AcmeNothingSynced },
]);
```

In a `.vue` file, the same card is a `<FfFormRow label="Sync status" stacked tight>` holding `<FfBadge variant="success">Synced</FfBadge>`, then `<FfButton variant="secondary" @click="reloadEntry">Refresh</FfButton>`. `FfBadge` variants are `success`, `warning`, `danger`, `neutral` and `faded`.

## Errors

- Each item renders in its own guard. If your component throws, its card is hidden and the error is logged; the other items and the page keep working. That includes an uncaught error from a handler, such as a rejected request, so catch your own request errors.
- A filter callback that throws, or forgets to `return` the items, empties that slot and is logged. `@wordpress/hooks` stops at the first callback that throws, so the other add-ons' items in the same slot are lost with it. Always return the list.
- An empty slot renders nothing.

## React or plain JS in a slot

A slot takes Vue components only, so wrap anything else in a thin Vue component. Bundle your own React; the admin doesn't provide one.

```js
import { h } from '@fluentform/vue';
import { createRoot } from 'react-dom/client';
import { createElement } from 'react';
import { AcmePanel, AcmeErrorBoundary } from './react/AcmePanel';

const AcmeReactSlot = {
    name: 'AcmeReactSlot',
    props: ['entry', 'entryId', 'reloadEntry'],
    mounted() {
        this.root = createRoot(this.$refs.box);
        this.draw();
    },
    watch: {
        entry: 'draw',
    },
    beforeUnmount() {
        this.root.unmount();
    },
    methods: {
        draw() {
            this.root.render(
                createElement(AcmeErrorBoundary, null, createElement(AcmePanel, { entry: this.entry, onChanged: this.reloadEntry })),
            );
        },
    },
    render() {
        return h('div', { ref: 'box' });
    },
};
```

- Mount in `mounted()`, unmount in `beforeUnmount()`, and render again from a `watch` on the props you use, since they change after a reload.
- Give the React tree its own error boundary. The slot's guard only sees errors from the Vue wrapper, not from inside React.
- Render React elements, never HTML strings.

## Security

Hiding an item is not access control. Your REST routes must check the user's permission on the server.
