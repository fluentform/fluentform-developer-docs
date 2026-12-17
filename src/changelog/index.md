---
editLink: false
---

# Changelog

Flat per-release notes for Fluent Forms Free and Pro. For deeper migration / developer guidance, see the [Upgrade Guide](/upgrade-guide/%RELEASE_7%/).

---

## 7.0.0 — December 11, 2026

### Free plugin

- Adds a completely redesigned admin as faster , with dark mode and in-place embed and integration setup
- Adds a form outline, quick-add fields and bulk field deletion
- Adds CAPTCHA toggles and developer hooks
- Improves translations and consistent Fluent Forms wording
- Strengthens Stripe checkout validation and protects payment secrets
- Improves security across form settings, submissions, coupons, uploads and imports
- Fixes field ordering, inactive form status and concurrent entry limits
- Fixes payment export decimals and doubled textarea breaks in entries and emails
- Fixes integration-feed saving and styling with older Pro versions

### Pro plugin

- Adds a redesigned Appearance panel with live previews, plus Partial Entries and Inventory screens
- Improves Admin Approval guidance and Styler translations
- Strengthens PayPal trials, subscription validation and held-order handling
- Improves payment security across PayPal, Authorize.Net, Mollie, Paystack, Paddle and Razorpay
- Improves form, styler, feed and integration security
- Adds upload and draft-save rate limits
- Improves AI form, Shortcode and phone field sanitization
- Fixes Telegram textarea formatting and pending subscription order totals
- Fixes stock checks for dynamically priced items
- Fixes renewed and in-grace-period licenses showing as expired

---

## 6.2.18 — December 2, 2026

### Free plugin

- Adds a `fluentform_form_submitted` DOM event for conversion tracking
- Fixes a subscription plan with both a trial and a signup fee charging the fee; the trial now wins, as in the editor
- Improves migrator security so entries import only into the migrated form, for users with entry access
- Improves entry security when changing an entry's user
- Improves {embed_post.\*} SmartCode security for revisions, internal post types and password-protected pages
- Adds FluentHub MCP access for Fluent Forms managers, limited to the tools they may use
- Adds a FluentHub connection card to the MCP settings screen
- Improves MCP connection names so one AI app can connect to several sites
- Improves Install FluentHub to say why an automatic install failed
- Improves entry navigation security
- Improves form block security
- Improves receipt-link security
- Improves payment & subscription security
- Improves SmartCode security in confirmation messages, links and attributes
- Improves {user.\*}, {embed_post.\*} and {cookie.\*} SmartCode security
- Improves security of submitted values in shortcodes, redirects and email recipients
- Improves entry-view security for rich text submissions
- Fixes Stripe manual-capture payments running success actions before capture
- Fixes site-cloning tools failing on the dashboard stats cache
- Fixes bulk resend using the first entry's page for every entry
- Fixes AI-generated fields missing default settings

### Pro plugin

- Improves Entries Import security for the entry's user
- Improves Post/CPT Selection, Post Update and taxonomy field security
- Improves Admin Approval and Double Opt-in security
- Improves Post Feed and User Registration feed security
- Improves Dynamic Field and Chained Select security
- Improves conditional content security in emails
- Improves step-form entry-view security for rich text submissions
- Improves {render_images} SmartCode security
- Improves receipt-link security
- Improves payment & subscription security
- Improves file upload security
- Fixes some PayPal and Square payment notifications failing
- Fixes Install FluentHub not updating an older FluentHub

---

## 6.2.17 — November 2, 2026

### Free plugin

- Fixes Turnstile sometimes not rendering
- Fixes Slack and Discord sometimes missing field data on multi-integration submissions
- Fixes Slack dropping a field answered with "0"
- Improves security of Mailchimp API key validation
- Fixes form re-import overwriting forms a manager can't access
- Fixes the dashboard widget showing stats from restricted forms
- Improves manager-permission security so access stays within their assigned forms
- Improves form-settings security so protected options can't be saved through the generic settings endpoint
- Improves global-settings security to keep internal data private
- Improves entry-view security so external images show as a link instead of loading
- Improves security of file matching during entry cleanup, avoiding unrelated files with similar names
- Improves email-attachment security so only files from their own entry are used
- Improves entry-deletion security to protect files still used by other entries
- Fixes the payment-success email not sending for some free orders
- Improves Range Slider security so product quantities accept only whole numbers within range
- Improves subscription security so fixed-amount coupon discounts always add up correctly
- Improves checkout security so the order total stays accurate if a paid item is removed
- Improves payment security so an amount rounding to zero can't be accepted

### Pro plugin

- Adds one-click connect for Google Sheets and Notion improving the security
- Fixes the Notion database list breaking on a database with no title
- Improves WebHook security so feeds stay within the form a manager has access to
- Fixes Submission filters not matching Date/Time fields
- Fixes OpenStreetMap address lookup's loading state and City fallback
- Improves Inventory security so stock limits only accept valid quantities
- Fixes Inventory refusing a submission over a sold-out product hidden by conditional logic
- Improves Double Opt-in security so auto-delete only removes the entry's own files
- Improves Resend Notification security so only files from their own entry are used

---

## 6.2.16 — October 16, 2026

### Free plugin

- Adds "Add my past orders" to claim guest orders by email
- Adds a smart code picker to the Custom HTML field
- Adds MCP tools to the WordPress Abilities REST API
- Fixes missing emails on payment forms without a Payment Method field
- Fixes a fatal error in the [ff_entry] shortcode
- Fixes entry export including all fields when none are selected
- Fixes a redundant aria-label on field labels
- Fixes wrong field types for Dropdown and Simple Text from AI and MCP
- Restricts [ff_entry] to entry viewers and the submitter
- Links guest orders only after email confirmation
- Rejects invalid payment amounts, quantities, and checkbox values
- Tightens permission checks on theme settings in shortcodes and blocks
- Stops form import from granting a higher user role than the importer has

### Pro plugin

- Adds a "Map all form fields" button to Google Sheets feeds
- Fixes Google Sheets feeds saving with no fields mapped and adding empty rows
- Fixes Global Inventory options valued "0", like free tickets, not counting toward their stock limit
- Fixes Global Inventory radio and dropdown options without an inventory item always showing as out of stock
- Hardens Global Inventory stock limits so they can't be exceeded
- Hardens coupon use limits so they can't be bypassed, including codes typed in a different case and non-stackable coupons
- Hardens security for User Registration feed roles, PayPal subscription notifications, guest order linking, and submitted values on confirmation pages

---

## 6.2.15 — September 30, 2026

### Free plugin

- Adds a Stripe Payment Element option to the inline Stripe field, with Apple Pay and Google Pay
- Adds an Autocomplete setting on form fields so browsers can fill in details like name, email, and address
- Adds a Duplicate option for integration feeds
- Adds an Export option to the Entries page
- Adds an optional per-form AI Agents (WebMCP) setting that describes your form to AI-powered browsers, turned off by default
- Fixes the fluentform_info shortcode output so it is escaped safely
- Fixes Stripe 3D Secure payments not completing on conversational forms
- Fixes CleanTalk checking the same submission more than once
- Fixes the default report date range missing today's entries on sites ahead of UTC
- Fixes conversational forms that could not be edited after their fields were updated through MCP
- Hardens input sanitization and permission checks across field settings, blocks, and entries
- Fixes payment forms accepting a zero, negative, or unlisted payment value that could skip payment
- Sends the Payment Success email only for paid orders, free choices, and fully discounted coupon orders

### Pro plugin

- Adds the Autocomplete setting to the Phone field
- Adds a Resubscribe option to CleverReach feeds to reactivate contacts who unsubscribed
- Fixes the Salesforce connection failing with a "missing required code challenge" error
- Fixes inventory stock staying reserved after a failed payment
- Fixes a Global Inventory item set to 0 being treated as unlimited instead of sold out
- Fixes ranking field survey results showing 100% for every option
- Fixes custom Element Class and read-only not applying to Net Promoter Score fields
- Fixes the ChatGPT loader hiding form validation errors
- Fixes the CleverReach list dropdown missing lists on large accounts
- Fixes the default report date range missing today's entries on sites ahead of UTC
- Hardens security for user update and post feeds, dynamic field results, and field settings output

---

## 6.2.14 — September 15, 2026

### Free plugin

- Improves Stripe payment confirmation when updates arrive after checkout
- Improves payment retries and checkout confirmation messages
- Improves subscription trial, installment, and custom amount processing
- Improves refund and completed payment consistency
- Refines payment totals for conditional quantities and inventory-controlled items
- Improves notification delivery for valid zero-value orders
- Refines manager search and admin data handling
- Improves form import reliability
- Improves Save & Resume, entry status, and payment receipt handling
- Improves compatibility for advanced Date field configuration

### Pro plugin

- Improves Save & Resume link reliability
- Keeps deferred account updates associated with the original form submission
- Improves background task and Authorize.Net update reliability
- Improves PayPal payment and subscription processing
- Refines inventory calculations for conditional and sold-out payment items
- Improves subscription installment, refund, and custom amount processing
- Improves double-opt-in and User Registration processing
- Keeps front-end entry views from changing an entry's read status
- Improves featured-image updates and Form Styler exports
- Improves compatibility across supported Fluent Forms Free versions

---

## 6.2.13 — August 22, 2026

### Free plugin

- Adds minimum and maximum selection limits for checkbox and multi-select fields
- Improves the Other option (checkable inputs) so a preselected value shows its text input on page load
- Improves accessibility of the required Other input with proper validation state
- Fixes the empty Other marker showing in stored entries, email, and PDF output
- Fixes file type validation so extensions are matched case-insensitively on upload and import
- Fixes Global Inventory mappings being lost through Bulk Edit and save
- Fixes target="_blank" being stripped from Confirmation Message links
- Fixes the captcha notice showing when no captcha type is selected
- Fixes geolocation falling back to the next provider when the ipinfo token fails

### Pro plugin

- Accepts uploaded and imported files regardless of extension casing, like .JPG or .jpg
- Clears the bulk-actions bar on the entries screen after an action finishes
- Adds a setting for the message shown when "Other" is chosen but left blank
- Ties each Authorize.Net charge to its own order and blocks charge reuse
- Limits entry replay to safe integration feeds, blocking user-account update replays
- Requires an HTTPS API URL for ActiveCampaign, with a clear error instead of silent sync loss
- Fixes over-limit coupons from being accepted
- Fixes Google Maps saving coordinates to the wrong address field when several are present
- Adds the fluentform/draft_nonce_verify filter to help Save & Resume on fully cached sites
- Fixes shared form links sometimes showing a "page not found" error

---

## 6.2.12 — August 10, 2026

### Free plugin

- Adds an optional MCP server that lets AI assistants work with your forms, entries, and reports, turned off by default
- Adds a Spam option to the entry status filter on the entries list
- Adds a notice when global captcha auto load is enabled but the keys are missing
- Improves the Steps progress indicator so you can click it to move between steps, like Tabs
- Improves how cookie smartcode values are handled and displayed
- Fixes a fatal error during Stripe checkout when pushing metadata
- Fixes Keyword-Based Restriction not blocking keywords in other alphabets, such as Cyrillic
- Fixes http:// being added to smartcode URLs in the email editor
- Fixes captcha fields not being added back to the form
- Fixes the bulk action bar showing when no entries are selected
- Fixes pagination alignment on the forms, entries, and payments lists
- Hardens output escaping and authorization across entries, reports, integrations, and payments
- Restricts payment bulk actions to the Manage Payments permission and revenue and payment type reports to the View Payments permission
- Restricts Slack integration requests to Slack hosts

### Pro plugin

- Adds Advanced Reporting tools to the MCP interface for AI assistants
- Adds one-click FluentHub install on the MCP settings page when Fluent Forms Pro is active
- Improves the Steps progress indicator so you can click it to move between steps, like Tabs
- Fixes the Reports country map not highlighting countries on translated sites
- Fixes coupon usage limits not counting stacked codes
- Fixes payment confirmations not being matched to the order that started them
- Hardens output escaping and authorization across entries, payments, reports, integrations, and file uploads
- Restricts integration and remote file requests to their expected hosts
- Reports → Subscriptions now counts only active and trialling subscriptions and reports recurring revenue per currency

---

## 6.2.11 — August 3, 2026

### Free plugin

- Added safeguards for outdated Fluent Forms Pro installations.

---

## 6.2.9 — July 28, 2026

### Free plugin

- Hardens output escaping in the ff_get shortcode
- Strengthens payment transaction reference generation for improved privacy
- On block themes, loads public form styles only on pages that contain a form

### Pro plugin

- Maintenance update with minor improvements and compatibility fixes

---

## 6.2.8 — July 23, 2026

### Free plugin

- Fixes a stored XSS vulnerability in form submission handling

---

## 6.2.7 — July 16, 2026

### Free plugin

- Fixes date field restrictions configurations
- Improves Advanced Date Configuration to support more restriction patterns: comparison operators, combined conditions, month/day/year rules, and fixed calendar dates
- Improve Stripe API keys encryption to prevent being unusable after the site WordPress security salts change
- Hardens the date field's inline script output against script-context injection

### Pro plugin

- Adds Google Places API (New) opt-in for address autocomplete on the Google Maps Integration settings
- Fixes MailerLite group dropdown missing groups beyond the first 50
- Fixes webhook URL losing percent-encoded characters on save
- Fixes an object injection vulnerability when prefilling forms with custom user or post meta
- Tightens payment transaction updates and subscription cancellation to require the Manage Payments permission

---

## 6.2.6 — July 10, 2026

### Free plugin

- Improves the Other option in conversational forms to be keyboard-activatable
- Fixes a manager privilege escalation via a delegated WordPress role
- Fixes a payment permission bypass letting form managers update transactions and cancel subscriptions
- Fixes an oEmbed JSONP path-traversal XSS vulnerability
- Fixes checkbox and radio Other option values not saving the translated label on multilingual sites
- Fixes the Other option requiring a double-click to select in conversational radio and checkbox questions

---

## 6.2.5 — June 9, 2026

### Free plugin

- Improved the authorization scope for entry deletion so bulk and single deletes stay within the authorized request
- Adds missing integrations to the addons list and global search
- Fixes a conditional logic for empty fields could evaluate incorrectly restoring the v6.2.2 behavior
- Fixes quiz question scores being lost on save when the settings start empty
- Fixes a fatal error when opening the editor for a deleted form
- Fixes duplicate field keys and broken drag-and-drop reorder in the editor advanced options
- Fixes coupon not clearing when conditional logic hides the coupon field
- Fixes overly long entry export URLs
- Fixes full-URL smartcodes being double-encoded by the shortcode parser
- Fixes submission and payment smartcodes not resolving on email/notification resend
- Fixes scheduler temporary-file cleanup to honor the temp_file_delete_time filter

---

## 6.2.4 — May 25, 2026

### Free plugin

- Fixes conversational form pretty URLs rendering
- Fixes Pretty URL toggle not persisting when disabled
- Fixes multi-step form submit visibility and step-skip logic
- Adds a notice when the Fluent Forms REST endpoints are unreachable so the empty form and entry lists after an upgrade are easier to diagnose

### Pro plugin

- Adds image cropping support to the Featured Image field on Post forms
- Fixes conversational form pretty URLs rendering

---

## 6.2.3 — May 21, 2026

### Free plugin

- Adds option-group support for Dropdown and Multi-select fields
- Adds pinned-column support in the entries table
- Adds new icon presets, SVG icon support, and active/inactive color options for the Ratings field
- Adds search to the form switcher in entries
- Improves keyboard navigation in the entries table
- Improves accessibility for fixed columns and action buttons in entries
- Updates DOMPurify, PostCSS, and the Babel transform helper to address security vulnerabilities (CVE-2026-44728)
- Fixes conditional logic settings not showing for custom fields in the editor
- Fixes conditional logic not-equal check when the target field has no value
- Fixes Name field layout when a sub-field has no label
- Fixes text and list formatting differences between the editor and preview
- Fixes AI form builder losing field hints for non-English prompts
- Fixes missing submission date in Excel exports
- Fixes garbled export filenames for forms with non-Latin titles
- Fixes form import breaking confirmation and notification settings
- Fixes the Find feature missing forms inside page-builder popups
- Fixes entries not sorting by actual submission date
- Fixes form import corrupting custom CSS and JavaScript code
- Fixes visual artifacts in the collapsed form-settings sidebar
- Fixes Global Settings sidebar collapse toggle not working on desktop
- Fixes the Excel export option incorrectly labeled as xlsv
- Fixes entry Next and Previous navigation breaking on sites that use a custom DB table prefix
- Fixes fatal error when a Textarea field receives an array value during submission processing
- Fixes multi-word Google Fonts not loading in conversational forms
- Fixes `textdomain_just_in_time` notice on WordPress 6.7 and later, including WP Staging staging environments
- Fixes several strings that could not be translated on non-English admin sites
- Fixes the Entries page label showing garbled text on German-language sites
- Fixes confirmation redirect URL losing query-string values with encoded characters

### Pro plugin

- Adds Tabs style for multi-step forms with Top and Left layouts, clickable step navigation, and a compact progress bar option
- Adds a new Ranking field for ranking options by drag and drop in list or grid layout with quiz and report support
- Adds PayPal Orders API v2 and Subscriptions API support
- Adds image cropping for file upload fields with ratio and exact-dimension options
- Adds pretty URL support for Landing Page and Conversational Form share pages
- Adds keyboard shortcut support for saving form settings
- Improves Conversational Form share options with email and embed copy buttons
- Improves Landing Page share settings
- Improves the Advanced Entries Filter UX with cleaner labels, grouped operators, and tidier value inputs
- Improves the Advanced Entries Filter to support not-in and not-equal operators
- Upgrades HubSpot integration to CRM v3 and Lists v3 APIs
- Fixes custom radio and checkbox styles not rendering correctly on Safari and iOS
- Fixes payment status filter on translated admin sites
- Fixes ACF grouped fields not showing in post feed mapping
- Fixes Google Sheets integration failing when a worksheet name contains special characters
- Fixes repeater field including non-input fields in its response table
- Fixes HubSpot checkbox values being sent with an extra semicolon
- Fixes long HubSpot custom field labels being cut off in the settings dropdown
- Fixes taxonomy field showing IDs instead of names in entries and notifications
- Fixes AmoCRM OAuth redirect for amocrm.ru users
- Fixes subscription description showing recurring text when billing is set to once with a signup fee
- Fixes Landing Page media-left layout cutting off form fields
- Fixes Save Progress email not respecting SMTP plugin reply-to settings
- Fixes Authorize.Net treating held-for-review payments as failures
- Fixes Authorize.Net payment failing due to phone number validation
- Fixes HubSpot field mapping incorrectly converting text values to dates
- Fixes Dynamic field startsWith and endsWith filter options being swapped
- Fixes Advanced entries filter returning no results for numeric, date, and text searches
- Fixes italic text not rendering in custom HTML fields in conversational forms
- Fixes multi-word Google Fonts not loading in conversational forms
- Fixes save-and-resume drafts being visible across logged-in users on shared accounts
- Fixes Pipedrive Persons feed duplicating the Marketing Status field
- Fixes Pipedrive failing the API call when Marketing Status is set to No Consent
- Fixes Pipedrive integration error when campaigns are active
- Fixes Pipedrive Lead field mappings sending wrong data types for date and numeric custom fields
- Fixes Brevo integration not sending boolean field values correctly
- Fixes Brevo integration not mapping multiple-choice and category attribute types from Checkbox and Multi-select form fields
- Fixes the Offline payment method label not translatable in notifications

---

## 6.2.2 — April 23, 2026

### Free plugin

- Adds subscription field support in payment calculations
- Fix raw cookie values for smartcodes
- Hardens email attachment path resolution to keep notification attachments inside allowed paths
- Hardens predefined form payload handling and confirmation validation
- Improves compatibility for legacy predefined field option validation
- Improves form-scoped access for submission collection and print endpoints
- Tightens allowed-forms scope handling for form managers
- Ensures form settings are normalized before use
- Fix integration ActiveCampaign issue
- Preserves post feed draft values on resume
- Respects user locale in the form editor
- Improves ACL permission checks and helper coverage for delegated and full-access flows
- Hardens form HTML sanitization by blocking event handlers and escaping permission-message shortcode output
- Improve global integration settings access restriction and protects payment-filters AJAX metadata endpoint
- Sanitizes form step settings while preserving safe HTML in step button text
- Improves entry export to honor submission-info selection
- Improves multisite site setup until initialization
- Improves long entry content previews

### Pro plugin

- Adds support for subscription payments calculation
- Fixes resent email attachment path hardening and public uploaded-file deletion safety
- Hardens public UI output, modal shortcode attributes, save-and-resume email links, and webhook transport URLs
- Hardens Razorpay modal verification and validates Razorpay payments against the expected order amount
- Fixes currency-formatted payment values rejected during WPForms entry import
- Improves CSV and chained-select upload compatibility with framework v2 request files
- Fixes long partial-entry export URLs
- Loads frontend TinyMCE table and code plugins from Pro assets
- Adds `fluentform/admin_approval_confirmation_message` filter hook and preserves admin-approval raw HTML settings
- Improves post-field behavior with taxonomy-hierarchy support, safer public post-details lookup, and post-update image-state reset

---

## 6.2.1 — April 16, 2026

### Free plugin

- Hardens form-scoped permissions across legacy AJAX and REST actions
- Adds opt-in legacy HMAC fallback for pre-6.2.0 encrypted tokens to ease upgrade compatibility
- Adds filter hooks for honeypot, Akismet, and CAPTCHA spam/failed messages
- Adds database indexes to the `fluentform_form_analytics` table for faster reporting queries
- Adds mbstring fallback for servers without the extension
- Improves frontend submission reliability by falling back to the form instance AJAX URL when global vars are missing
- Fixes public PDF download support for legacy links
- Fixes draft submissions table support in entry export
- Fixes entries search ACL issue
- Fixes All Entries page localStorage persistence
- Fixes character-limit validation showing the configured message instead of a raw field name
- Fixes numeric validation so numeric-looking text is no longer treated as a number
- Fixes WPML addon activation failing with an "Invalid plugin" error

### Pro plugin

- Fixes imported entries after framework v2 request namespace changes
- Fixes imported form styles not being restored correctly
- Hardens entry, preview, webhook, Zapier, import, and resend actions with form-scoped authorization checks
- Hardens payment bulk actions and legacy payment AJAX fallbacks against unauthorized form access

---

## 6.2.0 — April 1, 2026

See the [6.2.0 upgrade guide](/upgrade-guide/6.2.0/) for the framework v2 migration (Collection return type, namespace renames, deprecated classes, hook-name normalization).
