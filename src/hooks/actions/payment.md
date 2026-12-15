# Payment Hooks

<Badge type="tip" vertical="top" text="Action Hooks" /> <Badge type="warning" vertical="top" text="50 Hooks" />

These hooks fire during payment processing — rendering, status changes, refunds, subscriptions, and webhooks.

<explain-block title="fluentform/after_entry_payment_deleted">

**Description**

This action runs after payment entries deleted

**Parameters**
- `$entries` (array) Deleted entries id
- `$transactions` (array) Transaction entries to delete

**Usage:**
```php 
add_action('fluentform/after_entry_payment_deleted', function($entries, $transactions) {
   // Do your stuff here
}, 10, 2);
```

**Reference**

`do_action('fluentform/after_entry_payment_deleted', $entries, $transactionData);`

This action is located in `fluentformpro/src/Payments/Classes/PaymentEntries.php`

</explain-block>

<explain-block title="fluentform/after_payment_status_change">

<Badge type="tip" vertical="top" text="Pro" />

**Parameters**

- `$newStatus` — see source
- `$this` — see source

**Usage**

```php
add_action('fluentform/after_payment_status_change', function ($newStatus, $this) {
    // your code
}, 10, 2);
```

**Reference**

`do_action('fluentform/after_payment_status_change', $newStatus, $this->getSubmission());`

This action is located in `src/Payments/PaymentMethods/BaseProcessor.php` (line 263).

</explain-block>

<explain-block title="fluentform/after_transaction_status_change">

**Description**

This action runs when change transaction status.

**Parameters**
- `$status` (string) Valid Payment Status
- `$submission` (object) Submission
- `$transtionId` (int) Transaction ID

**Usage:**
```php 
add_action('fluentform/after_transaction_status_change', function($status, $submission, $transtionId) {
   // Do your stuff here
}, 10, 3);
```

**Reference**

`do_action(
'fluentform/after_transaction_status_change',
$newStatus,
$this->getSubmission(),
$transactionId
);`

This action is located in `fluentformpro/src/Payments/PaymentMethods/BaseProcessor.php`

</explain-block>

<explain-block title="fluentform/before_entry_payment_deleted">

**Description**

This action runs before payment entries delete

**Parameters**
- `$entries` (array) Deleted entries id
- `$transactions` (array) Transaction entries to delete

**Usage:**
```php 
add_action('fluentform/before_entry_payment_deleted', function($entries, $transactions) {
   // Do your stuff here
}, 10, 2);
```

**Reference**

`do_action('fluentform/before_entry_payment_deleted', $entries, $transactionData);`

This action is located in `fluentformpro/src/Payments/Classes/PaymentEntries.php`

</explain-block>

<explain-block title="fluentform/before_insert_payment_form">

**Description**

If the form has payment then this action will be fired before submission. You can use this to do your payment related custom tasks.

**Parameters**
- `$insertData` Form response data
- `$formData` Form Raw Data
- `$form` Form Object

**Usage:**
```php 
add_action('fluentform/before_insert_payment_form', function ($insertData, $formRawData, $form){
   // Do your stuff here
}, 10, 3);
```

**Reference**

`$this->app->doAction('fluentform/submission_inserted_' . $form->type . '_form', $insertId, $formData, $form);`

This action is located in `fluentform/app/Services/Form/SubmissionHandlerService.php`

</explain-block>

<explain-block title="fluentform/before_payment_status_change">

<Badge type="tip" vertical="top" text="Pro" />

**Parameters**

- `$newStatus` — see source
- `$this` — see source

**Usage**

```php
add_action('fluentform/before_payment_status_change', function ($newStatus, $this) {
    // your code
}, 10, 2);
```

**Reference**

`do_action('fluentform/before_payment_status_change', $newStatus, $this->getSubmission());`

This action is located in `src/Payments/PaymentMethods/BaseProcessor.php` (line 229).

</explain-block>

<explain-block title="fluentform/form_payment_success">

**Description**

This action runs after PayPal subscription complete

**Parameters**
- `$submission` (object) Submission Object
- `$transaction` (array) Transaction Data
- `$formId` (int) Form ID
- `$ipnVerified` (boolean) Ipn Verification

**Usage:**
```php 
add_action('fluentform/form_payment_success', function($submission, $transaction, $formId, $ipnVerified) {
   // Do your stuff here
}, 10, 4);
```

**Reference**

`do_action('fluentform/form_payment_success', $submission, $transaction, $formId, false);`

This action is located in `fluentformpro/src/Payments/PaymentMethods/PayPal/API/IPN.php`

</explain-block>

<explain-block title="fluentform/form_submission_activity_start">

**Description**

This action runs when PayPal INP process subscription payment or Stripe handle cancelled subscription.

**Parameters**
- `$formId` (ing) Form Id

**Usage:**
```php 
add_action('fluentform/form_submission_activity_start', function($formId) {
   // Do your stuff here
}, 10, 1);
```

**Reference**

`do_action('fluentform/form_submission_activity_start', $submission->form_id);`

This action is located in `fluentformpro/src/Payments/PaymentMethods/PayPal/API/IPN.php -> processSubscriptionPayment()`
This action is located in `fluentformpro/src/Payments/PaymentMethods/Stripe/API/StripeListener.php -> handleSubscriptionCancelled()`

</explain-block>

<explain-block title="fluentform/handle_authorizenet_">

<Badge type="tip" vertical="top" text="Pro" />

**Parameters**

- See source

**Usage**

```php
add_action('fluentform/handle_authorizenet_', function ($value) {
    // your code
}, 10, 1);
```

**Reference**

`do_action('fluentform/handle_authorizenet_' . $entityName . '_ipn', $data);`

This action is located in `src/Payments/PaymentMethods/AuthorizeNet/API/IPN.php` (line 115).

</explain-block>

<explain-block title="fluentform/handle_payment_ajax_endpoint">

**Parameters**

- `$route` — see source

**Usage**

```php
add_action('fluentform/handle_payment_ajax_endpoint', function ($route) {
    // your code
}, 10, 1);
```

**Reference**

`do_action('fluentform/handle_payment_ajax_endpoint', $route);`

This action is located in `app/Modules/Payments/AjaxEndpoints.php` (line 43).

</explain-block>

<explain-block title="fluentform/ipn_endpoint_{$paymentMethod}">

**Description**

This action runs when payment handler api notify.

**Usage:**
```php 
add_action('fluentform/ipn_endpoint_{$paymentMethod}', function() {
   // Do your stuff here
}, 10, 0);
```

**Note:** `{$paymentMethod}` is dynamic value. Replace `{$paymentMethod}` with valid payment method.

**Reference**

`do_action('fluentform/ipn_endpoint_' . $paymentMethod);`

This action is located in `fluentformpro/src/Payments/PaymentHandler.php`

</explain-block>

<explain-block title="fluentform/ipn_mollie_action_refunded">

**Description**

This action runs when  Mollie ipn verification response with refund.

**Parameters**
- `$amount` (int) Refund Amount
- `$submission` (object) Submission Object
- `$vendorData` - (array) Transaction vendor data
- `$data` (array) Encoded vendor data

**Usage:**
```php 
add_action('fluentform/ipn_mollie_action_refunded', function($amount, $submission, $vendorData, $data) {
   // Do your stuff here
}, 10, 4);
```

**Reference**

`do_action('fluentform/ipn_mollie_action_refunded', $refundAmount, $submission, $vendorTransaction, $data);`

This action is located in `fluentformpro/src/Payments/PaymentMethods/Mollie/API/IPN.php`

</explain-block>

<explain-block title="fluentform/ipn_mollie_action_{$status}">

**Description**

This action runs when  Mollie ipn verification response.

**Parameters**
- `$submission` (object) Submission Object
- `$vendorData` - (array) Transaction vendor data
- `$data` (array) Encoded vendor data

**Usage:**
```php 
add_action('fluentform/ipn_mollie_action_{$status}', function($submission, $vendorData, $data) {
   // Do your stuff here
}, 10, 3);
```

**Note:** `{$status}` is valid [Mollie payment status](https://docs.mollie.com/payments/status-changes). Replace `{$status}` with INP transaction type.

**Reference**

`do_action('fluentform/ipn_mollie_action_' . $status, $submission, $vendorTransaction, $data);`

This action is located in `fluentformpro/src/Payments/PaymentMethods/Mollie/API/IPN.php`

</explain-block>

<explain-block title="fluentform/ipn_paypal_action_web_accept">

**Description**

This action runs during the web accept PayPal ipn.

**Parameters**
- `$encoded_data_array` (array) Encoded Data
- `$submissionId` (int) Submission ID
- `$submission` (object) Submission Object
- `$ipnVerified` (boolean) Ipn Verification

**Usage:**
```php 
add_action('fluentform/ipn_paypal_action_web_accept', function($encoded_data_array, $submissionId, $submission, $ipnVerified) {
   // Do your stuff here
}, 10, 4);
```

**Reference**

`do_action('fluentform/ipn_paypal_action_web_accept', $encoded_data_array, $submissionId, $submission, $ipnVerified);`

This action is located in `fluentformpro/src/Payments/PaymentMethods/PayPal/API/IPN.php`

</explain-block>

<explain-block title="fluentform/ipn_paypal_action_{$txn_type}">

**Description**

This action runs when  PayPal ipn verification response. You can use to specify transaction type processing you want to perform.

**Parameters**
- `$encoded_data_array` (array) Encoded Data
- `$submissionId` (int) Submission ID
- `$submission` (object) Submission Object
- `$ipnVerified` (boolean) Ipn Verification

**Usage:**
```php 
add_action('fluentform/ipn_paypal_action_{$txn_type}', function($encoded_data_array, $submissionId, $submission, $ipnVerified) {
   // Do your stuff here
}, 10, 4);
```

**Note:** `{$txn_type}` is dynamic [IPN transaction types](https://developer.paypal.com/api/nvp-soap/ipn/IPNandPDTVariables/#link-ipntransactiontypes). Replace `{$txn_type}` with INP transaction type.

**Reference**

`do_action('fluentform/ipn_paypal_action_' . $encoded_data_array['txn_type'], $encoded_data_array, $submissionId, $submission, $ipnVerified);`

This action is located in `fluentformpro/src/Payments/PaymentMethods/PayPal/API/IPN.php`

</explain-block>

<explain-block title="fluentform/payment_failed">

**Description**

This action runs when handle payment charge error.

**Parameters**
- `$submission` (object) Submission
- `$transaction` (object) Transaction
- `$formId` (int) Form Id
- `$charge` (bool) Charged or not
- `$type` (string) Type
  - `customer`
  - `subscription`
  - `invoice`
  - `payment_intent`
  - `payment_error`

**Usage:**
```php 
add_action('fluentform/payment_failed', function($submission, $transaction, $formId, $charge, $type) {
   // Do your stuff here
}, 10, 5);
```

**Reference**

`do_action('fluentform/payment_failed', $submission, $transaction, $this->form->id, $charge, $type);`

This action is located in `fluentformpro/src/Payments/PaymentMethods/Stripe/StripeProcessor.php -> handlePaymentChargeError()`

</explain-block>

<explain-block title="fluentform/payment_frameless_{$paymentMethod}">

**Description**

This action runs before rendering the payment redirect handler page.

**Parameters**
- `$data` - (array) Payment Data

**Usage:**
```php 
add_action('fluentform/payment_frameless_{$paymentMethod}', function ($data){
   // Do your stuff here
}, 10, 1);
```

**Note:** `{$paymentMethod}` is dynamic method name. Replace `{$paymentMethod}` with Fluent Forms payment methods name.

**Reference**

`do_action('fluentform/payment_frameless_' . $paymentMethod, $data);`

This action is located in `fluentformpro/src/Payments/PaymentHandler.php`

</explain-block>

<explain-block title="fluentform/payment_method_render_{$paymentMethod}">

**Description**

This action runs if the form has single payment method, then the payment method is rendered using this method.

**Parameters**
- `$methodElement` (array) Payment Method Data
- `$form` (object) Form Object

**Usage:**
```php 
add_action('fluentform/payment_method_render_{$paymentMethod}', function ($methodElement, $data){
   // Do your stuff here
}, 10, 2);
```

**Note:** `{$paymentMethod}` is dynamic method name. Replace `{$paymentMethod}` with Fluent Forms payment methods name.

**Reference**

`do_action('fluentform/payment_method_render_' . $paymentMethod, $methodElement, $data);`

This action is located in `fluentformpro/src/Payments/Components/PaymentMethods.php`

</explain-block>

<explain-block title="fluentform/payment_receipt_after_content">

**Description**

This action runs after rendered payment receipt

**Parameters**
- `$submission` (object) Submission data

**Usage:**
```php 
add_action('fluentform/payment_receipt_after_content', function($submission) {
   // Do your stuff here
}, 10, 1);
```

**Reference**

`do_action('fluentform/payment_receipt_after_content', $this->entry);`

This action is located in `fluentformpro/src/Payments/Classes/PaymentReceipt.php`

</explain-block>

<explain-block title="fluentform/payment_receipt_before_content">

**Description**

This action runs before rendering payment receipt

**Parameters**
- `$submission` (object) Submission data

**Usage:**
```php 
add_action('fluentform/payment_receipt_before_content', function($submission) {
   // Do your stuff here
}, 10, 1);
```

**Reference**

`do_action('fluentform/payment_receipt_before_content', $this->entry);`

This action is located in `fluentformpro/src/Payments/Classes/PaymentReceipt.php`

</explain-block>

<explain-block title="fluentform/payment_refund_updated">

**Description**

This action runs when a gateway reports a new total for a refund that is already recorded on the entry, after the refund row is updated. It fires for the gateways that report refund totals this way (Mollie, Paystack and Razorpay); use `fluentform/payment_refund_updated_{$method}` for one method only.

**Parameters**

- `$refund` (object) The updated refund transaction
- `$formId` (int) Form ID

**Usage**

```php
add_action('fluentform/payment_refund_updated', function ($refund, $formId) {
    // Do your stuff here
}, 10, 2);
```

**Reference**

`do_action('fluentform/payment_refund_updated', $existingRefund, $existingRefund->form_id);`

This action is located in `app/Modules/Payments/PaymentMethods/BaseProcessor.php -> updateRefund()` and `fluentformpro/src/Payments/PaymentMethods/BaseProcessor.php -> updateRefund()`

</explain-block>

<explain-block title="fluentform/payment_refund_updated_{$method}">

**Description**

This action runs when a gateway reports a new total for a refund that is already recorded on the entry, after the refund row is updated. `{$method}` is the payment method key, for example `mollie`, `paystack` or `razorpay`.

**Parameters**

- `$refund` (object) The updated refund transaction
- `$formId` (int) Form ID

**Usage**

```php
add_action('fluentform/payment_refund_updated_mollie', function ($refund, $formId) {
    // Do your stuff here
}, 10, 2);
```

**Reference**

`do_action('fluentform/payment_refund_updated_' . $method, $existingRefund, $existingRefund->form_id);`

This action is located in `app/Modules/Payments/PaymentMethods/BaseProcessor.php -> updateRefund()` and `fluentformpro/src/Payments/PaymentMethods/BaseProcessor.php -> updateRefund()`

</explain-block>

<explain-block title="fluentform/payment_refunded">

**Description**

This action runs after a refund is recorded on an entry, from the entry's payment screen or from a gateway webhook. It fires when the refunds add up to the full amount paid. For a partial refund the action is `fluentform/payment_partially-refunded`, with the same parameters.

**Parameters**

- `$refund` (object) The refund transaction
- `$transaction` (object) The original payment transaction
- `$submission` (object) The entry

**Usage**

```php
add_action('fluentform/payment_refunded', function ($refund, $transaction, $submission) {
    // Do your stuff here
}, 10, 3);
```

**Reference**

`do_action('fluentform/payment_' . $status, $refund, $transaction, $submission);`

`$status` is `refunded` or `partially-refunded`. This action is located in `app/Modules/Payments/PaymentMethods/BaseProcessor.php -> refund()` and `fluentformpro/src/Payments/PaymentMethods/BaseProcessor.php -> refund()`

</explain-block>

<explain-block title="fluentform/payment_refunded_{$method}">

**Description**

The same as `fluentform/payment_refunded`, for one payment method only. `{$method}` is the payment method key, for example `stripe`, `paypal` or `test` (the key of offline payments). For a partial refund the action is `fluentform/payment_partially-refunded_{$method}`.

**Parameters**

- `$refund` (object) The refund transaction
- `$transaction` (object) The original payment transaction
- `$submission` (object) The entry

**Usage**

```php
add_action('fluentform/payment_refunded_stripe', function ($refund, $transaction, $submission) {
    // Do your stuff here
}, 10, 3);
```

**Reference**

`do_action('fluentform/payment_' . $status . '_' . $method, $refund, $transaction, $submission);`

This action is located in `app/Modules/Payments/PaymentMethods/BaseProcessor.php -> refund()` and `fluentformpro/src/Payments/PaymentMethods/BaseProcessor.php -> refund()`

</explain-block>

<explain-block title="fluentform/payment_square_inline_failed">

<Badge type="tip" vertical="top" text="Pro" />

**Parameters**

- `$submission` — see source
- `$transaction` — see source
- `$this` — see source
- `$charge` — see source
- `$type` — see source

**Usage**

```php
add_action('fluentform/payment_square_inline_failed', function ($submission, $transaction, $this, $charge, $type) {
    // your code
}, 10, 5);
```

**Reference**

`do_action('fluentform/payment_square_inline_failed', $submission, $transaction, $this->form->id, $charge, $type);`

This action is located in `src/Payments/PaymentMethods/Square/SquareInlineProcessor.php` (line 217).

</explain-block>

<explain-block title="fluentform/payment_stripe_failed">

**Description**

This action runs when handle payment charge error.

**Parameters**
- `$submission` (object) Submission
- `$transaction` (object) Transaction
- `$formId` (int) Form Id
- `$charge` (bool) Charged or not
- `$type` (string) Type
  - `customer`
  - `subscription`
  - `invoice`
  - `payment_intent`
  - `payment_error`

**Usage:**
```php 
add_action('fluentform/payment_stripe_failed', function($submission, $transaction, $formId, $charge, $type) {
   // Do your stuff here
}, 10, 5);
```

**Reference**

`do_action('fluentform/payment_stripe_failed', $submission, $transaction, $this->form->id, $charge, $type);`

This action is located in `fluentformpro/src/Payments/PaymentMethods/Stripe/StripeProcessor.php -> handlePaymentChargeError()`

</explain-block>

<explain-block title="fluentform/payment_subscription_status_to_cancelled">

**Description**

This action runs when subscription payment status change to cancelled

**Parameters**
- `$subscription` (object) Subscription data
- `$submission` (object) Submission data
- `$oldStatus` (string) Subscription old status

**Usage:**
```php 
add_action('fluentform/payment_subscription_status_to_cancelled', function($subscription, $submission, $oldStatus) {
   // Do your stuff here
}, 10, 3);
```

**Reference**

`do_action('fluentform/payment_subscription_status_to_cancelled', $subscription, $submission, $oldStatus);`

This action is located in `fluentformpro/src/Payments/Classes/PaymentManagement.php`

</explain-block>

<explain-block title="fluentform/payment_subscription_status_{$payment_method}_to_{$newStatus}">

**Description**

This action runs when subscription payment status change to cancelled

**Parameters**
- `$subscription` (object) Subscription data
- `$submission` (object) Submission data
- `$oldStatus` (string) Subscription old status

**Usage:**
```php 
add_action('fluentform/payment_subscription_status_{$payment_method}_to_{$newStatus}', function($subscription, $submission, $oldStatus) {
   // Do your stuff here
}, 10, 3);
```

**Note:** `{$payment_method}` and `{$newSatus}` is dynamic value. Replace `{$payment_method}` with fluentform valid payment method and `{$newSatus}` with valid subscription payment status for responsible payment method.

**Reference**

`do_action('fluentform/payment_subscription_status_' . $submission->payment_method . '_to_' . $newStatus, $subscription, $submission, $oldStatus);`

This action is located in `fluentformpro/src/Payments/Classes/PaymentManagement.php`

</explain-block>

<explain-block title="fluentform/payment_view_{$route}">

**Description**

This action runs before rendering the payment handler view.

**Parameters**
- `$data` - (array) Payment Data

**Usage:**
```php 
add_action('fluentform/payment_view_{$route}', function($data) {
   // Do your stuff here
}, 10, 1);
```

**Note:** `{$route}` is dynamic value. Replace `{$route}` with valid payment view route.

**Reference**

`do_action('fluentform/payment_view_' . $route, $data);`

This action is located in `fluentformpro/src/Payments/PaymentHandler.php`

</explain-block>

<explain-block title="fluentform/process_payment">

**Description**

This action runs when process payment

**Parameters**
- `$submissionId` (int) Form ID
- `$submissionData` (array) Submission Data
- `$form` (object) Form
- `$methodSettings` (array) Selected Method Settings
- `$subscriptionItems` (boolean) Is Subscription
- `$totalPayable` (int) Payable amount
- `$submissionServiceHandler` (object) Service Handler Instance

**Usage:**
```php 
add_action('fluentform/process_payment', function($submissionId, $submissionData, $form, $methodSettings, $subscriptionItems, $totalPayable, $submissionServiceHandler) {
   // Do your stuff here
}, 10, 7);
```

**Reference**

`do_action('fluentform/process_payment', $this->submissionId, $this->submissionData, $this->form, $this->methodSettings, !!$subscriptionItems, $totalPayable, $this->submissionServiceHandler);`

This action is located in `fluentformpro/src/Payments/Classes/PaymentAction.php`

</explain-block>

<explain-block title="fluentform/process_payment_square_">

<Badge type="tip" vertical="top" text="Pro" />

**Parameters**

- See source

**Usage**

```php
add_action('fluentform/process_payment_square_', function ($value) {
    // your code
}, 10, 1);
```

**Reference**

`do_action('fluentform/process_payment_square_' . $processor, $submissionId, $submissionData, $form, $methodSettings, $hasSubscriptions, $totalPayable);`

This action is located in `src/Payments/PaymentMethods/Square/SquareHandler.php` (line 248).

</explain-block>

<explain-block title="fluentform/process_payment_stripe_">

<Badge type="tip" vertical="top" text="Pro" />

**Parameters**

- See source

**Usage**

```php
add_action('fluentform/process_payment_stripe_', function ($value) {
    // your code
}, 10, 1);
```

**Reference**

`do_action('fluentform/process_payment_stripe_' . $processor, $submissionId, $submissionData, $form, $methodSettings, $hasSubscriptions, $totalPayable);`

This action is located in `src/Payments/PaymentMethods/Stripe/StripeHandler.php` (line 82).

</explain-block>

<explain-block title="fluentform/process_payment_{$method_name}">

**Description**

This action runs when process payment.

**Parameters**
- `$submissionId` (int) Form ID
- `$submissionData` (array) Submission Data
- `$form` (object) Form
- `$methodSettings` (array) Selected Method Settings
- `$subscriptionItems` (boolean) Is Subscription
- `$totalPayable` (int) Payable amount

**Usage:**
```php 
add_action('fluentform/process_payment_{$method_name}', function($submissionId, $submissionData, $form, $methodSettings, $subscriptionItems, $totalPayable) {
   // Do your stuff here when process payment
}, 10, 6);
```

**Note:** `{$method_name}` is dynamic value. Replace `{$method_name}` with valid fluent form payment method name.

**Reference**

`do_action('fluentform/process_payment_' . $this->selectedPaymentMethod, $this->submissionId, $this->submissionData, $this->form, $this->methodSettings, !!$subscriptionItems, $totalPayable);`

This action is located in `fluentformpro/src/Payments/Classes/PaymentAction.php`

</explain-block>

<explain-block title="fluentform/render_payment_entries">

**Description**

This action runs before rendering the payment entries.

**Usage:**
```php 
add_action('fluentform/render_payment_entries', function (){
   // Do your stuff here
}, 10, 0);
```

**Reference**

`do_action('fluentform/render_payment_entries');`

This action is located in `fluentform/app/Modules/Registerer/Menu.php`

</explain-block>

<explain-block title="fluentform/rendering_payment_form">

**Description**

This action runs when rendering payment form.

**Parameters**
- `$form` (object) Payment Form

**Usage**
```php 
add_action('fluentform/rendering_payment_form', function($form) {
   // Do your stuff when rendering payment form
}, 10, 1);
```

**Reference**

`do_action('fluentform/rendering_payment_form', $form);`

This action is located in `fluentform/app/Modules/Component/Component.php`

</explain-block>

<explain-block title="fluentform/rendering_payment_method_{$methodName}">

**Description**

This action runs when rendering the payment active methods.

**Parameters**
- `$paymentMethod` - (string) Current Payment Method
- `$data` - (array)  Current Payment Element
- `$form` - (object) Form

**Usage:**
```php 
add_action('fluentform/rendering_payment_method_{$methodName}', function ($paymentMethod, $data, $form){
   // Do your stuff here
}, 10, 3);
```

**Note:** `{$methodName}` is dynamic method name. Replace `{$methodName}` with Fluent Forms payment methods name.

**Reference**

`do_action('fluentform/rendering_payment_method_' . $methodName, $activatedMethod, $data, $form);`

This action is located in `fluentformpro/src/Payments/Components/PaymentMethods.php`, `fluentform/app/Services/FluentConversational/Classes/Converter/Converter.php`

</explain-block>

<explain-block title="fluentform/stripe_customer_created">

**Description**

This action runs after created Stripe customer.

**Parameters**
- `$data` (array) Customer API response
- `$customerArgs` (array) Customer Args

**Usage:**
```php 
add_action('fluentform/stripe_customer_created', function($data, $customerArgs) {
   // Do your stuff here
}, 10, 2);
```

**Reference**

`do_action('fluentform/stripe_customer_created', $response, $customerArgs);`

This action is located in `fluentformpro/src/Payments/PaymentMethods/Stripe/API/Customer.php`

</explain-block>

<explain-block title="fluentform/subscription_payment_">

<Badge type="tip" vertical="top" text="Pro" />

**Parameters**

- See source

**Usage**

```php
add_action('fluentform/subscription_payment_', function ($value) {
    // your code
}, 10, 1);
```

**Reference**

`do_action('fluentform/subscription_payment_' . $newStatus, $subscription, $submission, false);`

This action is located in `src/Payments/PaymentMethods/BaseProcessor.php` (line 1191).

</explain-block>

<explain-block title="fluentform/subscription_payment_canceled">

**Description**

This action runs when recorded subscription cancelled.

**Parameters**
- `$subscription` - (object) Subscription data
- `$submission` - (object) Submission data
- `$vendorData` - (array) Subscription vendor data

**Usage:**
```php 
add_action('fluentform/subscription_payment_canceled', function($subscription, $submission, $vendorData) {
   // Do your stuff here
}, 10, 3);
```

**Reference**

`do_action('fluentform/subscription_payment_canceled', $subscription, $submission, $vendorData);`

This action is located in `fluentformpro/src/Payments/PaymentHelper.php`

</explain-block>

<explain-block title="fluentform/subscription_payment_canceled_{$payment_method}">

**Description**

This action runs when recorded subscription cancelled.

**Parameters**
- `$subscription` - (object) Subscription data
- `$submission` - (object) Submission data
- `$vendorData` - (array) Subscription vendor data

**Usage:**
```php 
add_action('fluentform/subscription_payment_canceled_{$payment_method}', function($subscription, $submission, $vendorData) {
   // Do your stuff here
}, 10, 3);
```

**Note:** `{$payment_method}` is dynamic value. Replace `{$payment_method}` with valid fluentform payment method name.

**Reference**

`do_action('fluentform/subscription_payment_canceled_' . $submission->payment_method, $subscription, $submission, $vendorData);`

This action is located in `fluentformpro/src/Payments/PaymentHelper.php`

</explain-block>

<explain-block title="fluentform/subscription_payment_received">

**Description**

This action runs when PayPal new subscription received.

**Parameters**
- `$submission` - (object) Submission data
- `$updatedSubscription` - (array) Subscription updated data
- `$formId` - (int) Form Id
- `$subscription` - (object) Subscription data

**Usage:**
```php 
add_action('fluentform/subscription_payment_received', function($subscription, $submission, $vendorData) {
   // Do your stuff here
}, 10, 4);
```

**Reference**

`do_action('fluentform/subscription_payment_received', $subscription, $submission, $vendorData);`

This action is located in `fluentformpro/src/Payments/PaymentMethods/PayPal/API/IPN.php`

</explain-block>

<explain-block title="fluentform/subscription_payment_received_paypal">

**Description**

This action runs when PayPal new subscription received.

**Parameters**
- `$submission` - (object) Submission data
- `$updatedSubscription` - (array) Subscription updated data
- `$formId` - (int) Form Id
- `$subscription` - (object) Subscription data

**Usage:**
```php 
add_action('fluentform/subscription_payment_received_paypal', function($subscription, $submission, $vendorData) {
   // Do your stuff here
}, 10, 4);
```

**Reference**

`do_action('fluentform/subscription_payment_received_paypal', $subscription, $submission, $vendorData);`

This action is located in `fluentformpro/src/Payments/PaymentMethods/PayPal/API/IPN.php`

</explain-block>

<explain-block title="fluentform/subscription_received_payment">

<Badge type="tip" vertical="top" text="Pro" />

**Parameters**

- `$subscription` — see source
- `$submission` — see source

**Usage**

```php
add_action('fluentform/subscription_received_payment', function ($subscription, $submission) {
    // your code
}, 10, 2);
```

**Reference**

`do_action('fluentform/subscription_received_payment', $subscription, $submission);`

This action is located in `src/Payments/PaymentMethods/BaseProcessor.php` (line 930).

</explain-block>

<explain-block title="fluentform/subscription_received_payment_">

<Badge type="tip" vertical="top" text="Pro" />

**Parameters**

- See source

**Usage**

```php
add_action('fluentform/subscription_received_payment_', function ($value) {
    // your code
}, 10, 1);
```

**Reference**

`do_action('fluentform/subscription_received_payment_' . $submission->payment_method, $subscription, $submission);`

This action is located in `src/Payments/PaymentMethods/BaseProcessor.php` (line 942).

</explain-block>

<explain-block title="fluentform/transaction_table_tbody_row">

**Description**

This action runs after render transaction receipt table body td.

**Parameters**
- `$transaction` (object) Transaction
- `$transactions` (array) Transactions

**Usage:**
```php 
add_action('fluentform/transaction_table_tbody_row', function($transaction, $transactions) {
   // Do your stuff here
}, 10, 2);
```

**Reference**

`do_action('fluentform/transaction_table_tbody_row', $transaction, $transactions);`

This action is located in `fluentformpro/src/views/receipt/transactions_table.php`

</explain-block>

<explain-block title="fluentform/transaction_table_thead_row">

**Description**

This action runs after creating transactions receipt table head (th).

**Parameters**
- `$transactions` (array) Transactions

**Usage:**
```php 
add_action('fluentform/transaction_table_thead_row', function($transactions) {
   // Do your stuff here
}, 10, 1);
```

**Reference**

`do_action('fluentform/transaction_table_thead_row', $transactions);`

This action is located in `fluentformpro/src/views/receipt/transactions_table.php`

</explain-block>

<explain-block title="fluentform/transactions_actions">

**Description**

This action runs when render transaction receipt table body actions.

**Parameters**
- `$transaction` (object) Transaction

**Usage:**
```php 
add_action('fluentform/transactions_actions', function($transaction) {
   // Do your stuff here
}, 10, 1);
```

**Reference**

`do_action('fluentform/transactions_actions', $transaction);`

This action is located in `fluentformpro/src/views/receipt/transactions_table.php`

</explain-block>

<explain-block title="fluentform/transactions_after_table">

**Description**

This action runs after created transaction receipt table.

**Parameters**
- `$transactions` (array) Transactions

**Usage:**
```php 
add_action('fluentform/transactions_after_table', function($transactions) {
   // Do your stuff here
}, 10, 1);
```

**Reference**

`do_action('fluentform/transactions_after_table', $transactions);`

This action is located in `fluentformpro/src/views/receipt/transactions_table.php`

</explain-block>

<explain-block title="fluentform/transactions_before_table">

**Description**

This action runs before creating transactions receipt table.

**Parameters**
- `$transaction` (array) Transactions

**Usage:**
```php 
add_action('fluentform/transactions_before_table', function($transactions) {
   // Do your stuff here
}, 10, 1);
```

**Reference**

`do_action('fluentform/transactions_before_table', $transactions);`

This action is located in `fluentformpro/src/views/receipt/transactions_table.php`

</explain-block>

<explain-block title="fluentform/transactions_before_table_close">

**Description**

This action runs before closing transactions receipt table.

**Parameters**
- `$transactions` (array) Transactions

**Usage:**
```php 
add_action('fluentform/transactions_before_table_close', function($transactions) {
   // Do your stuff here
}, 10, 1);
```

**Reference**

`do_action('fluentform/transactions_before_table_close', $transactions);`

This action is located in `fluentformpro/src/views/receipt/transactions_table.php`

</explain-block>
