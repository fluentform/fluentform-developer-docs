---
layout: home
title: Developer Docs
titleTemplate: Fluent Forms Developers

hero:
  name: Fluent Forms
  text: Developer Docs
  tagline: Extend Fluent Forms with new integrations, fields, payment methods and admin screens. Detailed documentation, handy code snippets and full code examples.
  actions:
    - theme: brand
      text: Get Started →
      link: /getting-started/
    - theme: alt
      text: View User Docs
      link: https://docs.fluentforms.com/
    - theme: alt
      text: Hook Reference
      link: /hooks/actions/
    - theme: alt
      text: Extend the Admin
      link: /guides/admin-ui/

features:
  - title: Architecture
    details: Fluent Forms data structure, framework basics, and how the internal components work together.
    link: /submission-lifecycle/
    linkText: Submission lifecycle
  - title: Hooks and Functions
    details: Action and filter hooks, global functions, helper classes and WP-CLI commands for working with Fluent Forms data.
    link: /hooks/filters/
    linkText: Filter hooks
  - title: Admin UI (Vue 3)
    details: Add your own screens, settings screens and entry panels to the admin with Vue 3 components.
    link: /guides/admin-ui/
    linkText: Extending the admin
  - title: PHP and REST APIs
    details: Build custom fields, integrations, payment methods and PDF templates, and work with the REST API.
    link: /api/endpoints/
    linkText: REST endpoints
---

<div class="home-links">

<div>

### Architecture

- [Submission Lifecycle](/submission-lifecycle/)
- [Database Schema](/database/)
- [Database Model Basics](/database/models/)

</div>

<div>

### Hooks and Functions

- [Action Hooks](/hooks/actions/)
- [Filter Hooks](/hooks/filters/)
- [Global Functions](/global-functions/)
- [Helper Classes](/helpers/)
- [CLI](/cli/)

</div>

<div>

### Admin UI

- [Extending the Admin](/guides/admin-ui/)
- [Your Own Screen](/guides/admin-ui/screens/)
- [Settings Screens](/guides/admin-ui/settings-screens/)
- [Entry Page Slots](/guides/admin-ui/entry-slots/)
- [Upgrade Guide: Fluent Forms %RELEASE_7%](/upgrade-guide/%RELEASE_7%/)

</div>

<div>

### APIs

- [Extend Form Fields](/api/classes/base-field-manager/)
- [Extend REST API](/api/extending-rest-api/)
- [Extend Integrations](/api/classes/integration-manager-controller/)
- [Extend Payment Process](/api/classes/base-processor/)
- [Extend Payment Method](/api/classes/base-payment-method/)
- [Extend PDF Templates](/api/classes/pdf-template-manager/)

</div>

</div>
