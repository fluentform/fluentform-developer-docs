---
title: JavaScript Events
description: Browser events that Fluent Forms fires on a public form, for conversion tracking, analytics and custom scripts.
---

# JavaScript Events

<Badge type="tip" vertical="top" text="Browser Events" />

## Introduction

Fluent Forms fires browser events while a visitor uses a form: when the form loads, when a step changes, when validation fails and when the server accepts a submission. Your script listens for an event and runs its own code, without touching the plugin's markup or scripts.

For example, an analytics plugin can count each accepted submission as a lead. This page uses that case as its running example.

The events come from `fluentform/resources/assets/public/form-submission.js`. Put your listener in a script that your theme or plugin enqueues on the pages that show a form.

::: warning
Conversational forms do not fire the events on this page.
:::

### Native Events vs. jQuery Events

Fluent Forms fires two kinds of events, and you listen for them in different ways.

A **native event** is a DOM `CustomEvent`. You listen with `addEventListener()` and read the data from `event.detail`. It needs no jQuery.

A **jQuery event** is fired with jQuery's `.trigger()`. Only a jQuery `.on()` handler receives it. `addEventListener()` does not. The data arrives as extra handler arguments.

This listener pair shows both kinds:

```js
// Native: works without jQuery.
document.addEventListener('fluentform_form_submitted', function (event) {
    console.log(event.detail.formId);
});

// jQuery: only .on() receives it.
jQuery(document.body).on('fluentform_init', function (event, $form, config) {
    console.log(config.id);
});
```

Use the native `fluentform_form_submitted` event for tracking. The jQuery events are for scripts that change how a form behaves.

## Native Events

| Event | Target | Bubbles | Fires |
| --- | --- | --- | --- |
| [`fluentform_form_submitted`](#fluentform_form_submitted) | The `<form>` element | Yes | Once per accepted submission that is not spam |
| [`fluentform_submission_success`](#fluentform_submission_success) | `document` | No | On each success response, spam included |
| [`fluentform_submission_failed`](#fluentform_submission_failed) | `document` | No | When the submit request fails |

### `fluentform_form_submitted` {#fluentform_form_submitted}

<Badge type="info" text="Since 6.2.18" />

This event fires once when the server accepts a submission and saves the entry. It is a stable public API: the event name and the `detail` properties in the table below do not change between versions.

The event bubbles, so one listener on `document` covers every form on the page:

```js
document.addEventListener('fluentform_form_submitted', function (event) {
    const form = event.target; // the <form> element
    const { formId, instanceId, entryId } = event.detail;

    // Send the lead to your analytics tool...
});
```

The event has these properties:

| Property | Type | Value |
| --- | --- | --- |
| `event.target` | `HTMLFormElement` | The `<form class="frm-fluent-form">` element |
| `event.bubbles` | `boolean` | `true` |
| `detail.formId` | `number` | The form ID. It stays the same across page loads and plugin versions |
| `detail.instanceId` | `string` | The form's `data-form_instance` attribute. It tells copies apart when one form is on a page twice |
| `detail.entryId` | `number\|null` | The saved entry ID, or `null` when the response has none |
| `detail.response` | `object` | The raw AJAX response. It is not part of the stable API and can change |

#### When It Fires

Fluent Forms submits every form over AJAX, so the page does not reload between the submit click and the event.

- The event fires after the server saves the entry.
- It fires before Fluent Forms resets or hides the form. Your listener can still read the submitted values from `event.target`.
- It fires before the browser follows a redirect confirmation.
- On a Stripe hosted checkout form, it fires just before the visitor leaves for Stripe. No success response returns to the page after an offsite checkout.
- On an inline Stripe form, it fires once, on the final success response.

#### When It Does Not Fire

- Validation errors, in the browser or on the server.
- CAPTCHA and honeypot failures.
- Entries that a spam filter (Akismet, CleanTalk) marks as spam, even when Fluent Forms stores the entry.

For a spam entry, the server adds `skip_success_event: true` to the response and the browser skips the event. You may change that decision with the `fluentform/skip_submission_success_event` filter. Return `true` to skip the event, `false` to fire it:

```php
add_filter('fluentform/skip_submission_success_event', function ($skip, $returnData, $form) {
    // Never fire the event for form 12, for example a test form.
    if (12 === (int) $form->id) {
        return true;
    }

    return $skip;
}, 10, 3);
```

#### Reading the Submitted Fields

The form still holds the submitted values when the event fires. Read them with `FormData`:

```js
document.addEventListener('fluentform_form_submitted', function (event) {
    const values = new FormData(event.target);
    const email = values.get('email');

    // Pass the email to your tracking tool, if the visitor gave consent...
});
```

The key is the field's name attribute, for example `email` or `names[first_name]`.

#### Getting the Form Title

The event carries the form ID, not the title. Forms live in the `fluentform_forms` table, not in posts. Look the title up on the server with the [PHP API](/php-api/):

```php
$form  = fluentFormApi('forms')->find($formId);
$title = $form ? $form->title : '';
```

### `fluentform_submission_success` {#fluentform_submission_success}

This event fires on `document` after a success response. `detail` holds `form` (the `<form>` element), `config` (the form's JavaScript settings) and `response` (the raw AJAX response):

```js
document.addEventListener('fluentform_submission_success', function (event) {
    const { form, config, response } = event.detail;
});
```

::: warning
Do not use this event to count conversions. It also fires for entries marked as spam, and it does not fire when a payment form sends the visitor to an offsite checkout. Use [`fluentform_form_submitted`](#fluentform_form_submitted).
:::

### `fluentform_submission_failed` {#fluentform_submission_failed}

This event fires on `document` when the submit request fails, for example when the server rejects the data with validation errors. `detail` holds `form` (the `<form>` element), `config` and `response` (the jQuery XHR object):

```js
document.addEventListener('fluentform_submission_failed', function (event) {
    const { form, response } = event.detail;

    console.log(response.responseJSON);
});
```

## jQuery Events

Bind these events with jQuery's `.on()`. The **Target** column says where to bind: `body` means `jQuery(document.body)` and "form" means the jQuery form object.

| Event | Target | Handler arguments | Fires |
| --- | --- | --- | --- |
| `fluentform_init` | `body` | `$form`, `config` | When a form is ready |
| `fluentform_init_{formId}` | `body` | `$form`, `config` | Same, for one form ID, for example `fluentform_init_12` |
| `fluentform_init_single` | form | `app`, `config` | Same, on the form itself |
| `fluentform_first_interaction` | form | none | Once, when the visitor first focuses a field |
| `ff_to_next_page` | form | `stepIndex` | After a multi-step form moves to the next step |
| `ff_to_prev_page` | form | `stepIndex` | After a multi-step form moves to the previous step |
| `fluentform_validation_failed` | form | `{ form, response }` | When validation in the browser fails on submit |
| `fluentform_error_below_element` | `body` | `{ form, element, message }` | Before an error message is shown below a field |
| `fluentform_error_in_stack` | `body` | `{ form, element, message }` | Before an error message is added to the error list below the form |
| `fluentform_submission_failed` | form | `{ form, response }` | When the submit request fails |
| `fluentform_next_action_{name}` | form | `{ form, response }` | When the server asks for one more step, such as a payment |
| `fluentform_submission_success` | form and `body` | `{ form, config, response }` | On each success response, spam included |
| `fluentform_reset` | `body` | `$form`, `config` | Before the form is reset, when the confirmation keeps the form visible |

`config` is the form's JavaScript settings object. It holds `id`, `settings`, `rules`, `form_instance` and `form_id_selector`. `app` is the object that `window.fluentFormApp($form)` returns.

`ff_to_next_page` and `ff_to_prev_page` also fire on `document`, with one `{ step, form }` argument. `stepIndex` and `step` are the zero-based index of the step now shown. `ff_to_next_page` fires only after the current step passes validation.

### Running Code When a Form Is Ready

Fluent Forms fires `fluentform_init` once for each form when the page is ready. Bind your handler before that, at the top level of your script and not inside a `jQuery(document).ready()` callback:

```js
jQuery(document.body).on('fluentform_init', function (event, $form, config) {
    $form.addClass('my-addon-ready');
});
```

To target one form, use the event with the form ID in its name:

```js
jQuery(document.body).on('fluentform_init_12', function (event, $form, config) {
    // Runs only for the form with ID 12...
});
```

### Tracking Step Changes

A multi-step form fires `ff_to_next_page` on the form each time the visitor moves forward:

```js
jQuery(document.body).on('fluentform_init', function (event, $form, config) {
    $form.on('ff_to_next_page', function (event, stepIndex) {
        console.log('Form ' + config.id + ' is now on step ' + (stepIndex + 1));
    });
});
```

### Starting a Form You Added Later

Fluent Forms starts the forms that are on the page when it loads. If your script adds a form to the page later, for example inside a popup, trigger `ff_reinit` on `document` with the form element:

```js
const formElement = document.querySelector('#my-popup form.frm-fluent-form');

jQuery(document).trigger('ff_reinit', [formElement]);
```

## Complete Example

This script sends each accepted submission to Google Tag Manager's `dataLayer` as a `generate_lead` event:

```js
document.addEventListener('fluentform_form_submitted', function (event) {
    const { formId, entryId } = event.detail;

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
        event: 'generate_lead',
        form_id: formId,
        entry_id: entryId,
    });
});
```

Enqueue the file on the front end from your plugin or your theme's `functions.php`. The listener is on `document`, so the script does not depend on the Fluent Forms scripts or on jQuery:

```php
add_action('wp_enqueue_scripts', function () {
    wp_enqueue_script(
        'my-addon-lead-tracking',
        plugins_url('lead-tracking.js', __FILE__),
        [],
        '1.0.0',
        true
    );
});
```

## Debugging

To confirm that the event fires, open a page with a form, paste this in the browser console, then submit the form:

```js
document.addEventListener('fluentform_form_submitted', function (event) {
    console.log('Form submitted', event.detail);
});
```

The console shows one line with `formId`, `instanceId` and `entryId`. If nothing shows:

- Submit with a validation error first. No line is the correct result for that.
- Check that the site runs Fluent Forms 6.2.18 or later.
- Check the AJAX response in the Network tab. If `data.skip_success_event` is `true`, the entry was marked as spam.
- Check that the form is not a conversational form.
