# Pretty Conversational Form URLs

<Badge type="tip" vertical="top" text="Guide" />

A conversational form's landing page has this URL by default:

```
https://example.com/?fluent-form=FORM_ID&form=SHARE_KEY
```

This guide changes it to a path such as:

```
https://example.com/my-forms/FORM_ID/SHARE_KEY
```

`SHARE_KEY` is only there when the form has a share key set in its conversational settings.

## Add the code

Add this to your theme's `functions.php` or a code snippets plugin.

```php
function my_ff_conversational_slug($slug)
{
    add_action('init', function () use ($slug) {
        add_rewrite_endpoint($slug, EP_ALL);
    });

    add_action('wp', function () use ($slug) {
        global $wp_query;

        $path = isset($wp_query->query_vars[$slug]) ? $wp_query->query_vars[$slug] : '';
        if (!$path) {
            return;
        }

        $parts = explode('/', trim($path, '/'));
        $formId = isset($parts[0]) ? absint($parts[0]) : 0;
        if (!$formId) {
            return;
        }

        $shareKey = isset($parts[1]) ? sanitize_text_field($parts[1]) : '';

        $paramKey = apply_filters('fluentform/conversational_url_slug', 'fluent-form');
        if ($paramKey === 'form') {
            $paramKey = 'fluent-form';
        }

        $_GET[$paramKey] = $formId;
        $_REQUEST[$paramKey] = $formId;

        $request = wpFluentForm('request');
        $request->set($paramKey, $formId);
        $request->set('form', $shareKey);
    });
}

my_ff_conversational_slug('my-forms');
```

Change `my-forms` to the slug you want.

## Save permalinks

After adding the code, go to **Settings → Permalinks** in wp-admin and click **Save Changes**. WordPress only picks up the new rewrite rule after that.

## How it works

- `add_rewrite_endpoint()` makes WordPress accept `/my-forms/…` and put the rest of the path in a query var.
- Fluent Forms renders the landing page on the `wp` action at priority 100. The snippet runs on `wp` at the default priority, so it sets the form ID and share key on the request before Fluent Forms reads them.
- If you changed the query parameter with [`fluentform/conversational_url_slug`](/hooks/filters/form/#fluentform_conversational_url_slug), the snippet uses your value. `form` is reserved for the share key, so Fluent Forms falls back to `fluent-form` when the filter returns `form`, and the snippet does the same.
- The links Fluent Forms shows in the admin still use the default `?fluent-form=` format. Both formats work.
