---
title: REST API Reference
description: The supported Fluent Forms REST endpoints, with the permission each one checks. Try them against your own site.
aside: false
outline: false
---

<script setup>
import { withBase } from 'vitepress'
</script>

# REST API Reference

The supported endpoints in the `fluentform/v1` namespace, with the Fluent Forms permission each one checks. To sign requests, see [Authentication](/api/authentication/). The [endpoint pages](/api/endpoints/) describe each parameter and response.

To send a request from this page:

1. Type your site's REST URL, such as `https://example.com/wp-json/fluentform/v1`, into the server field of an endpoint.
2. Type `username:application-password` into its **Authorization** field. See [Application Passwords](/api/authentication/#application-passwords).
3. Press **Try it out**.

::: warning Use a test site
Requests sent from this page change real data on the site you point it at.
:::

<ClientOnly>
  <OASpec :spec-url="withBase('/openapi/fluentform-v1.json')" />
</ClientOnly>
