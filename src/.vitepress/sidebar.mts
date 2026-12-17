import type { DefaultTheme } from 'vitepress'

export const sidebar: DefaultTheme.Sidebar = {
  '/database/': [
    {
      text: 'Database Schema',
      items: [
        {
          text: 'Introduction',
          link: '/database/'
        },
        {
          text: 'Model Basic',
          link: '/database/models/'
        },
        {
          text: 'Query Builder',
          link: '/database/query-builder'
        }
      ]
    },
    {
      text: 'Model Reference',
      items: [
        {
          text: 'Form',
          link: '/database/models/form'
        },
        {
          text: 'FormMeta',
          link: '/database/models/formmeta'
        },
        {
          text: 'FormAnalytics',
          link: '/database/models/formanalytics'
        },
        {
          text: 'Submission',
          link: '/database/models/submission'
        },
        {
          text: 'SubmissionMeta',
          link: '/database/models/submissionmeta'
        },
        {
          text: 'Entry',
          link: '/database/models/entry'
        },
        {
          text: 'EntryDetails',
          link: '/database/models/entrydetails'
        },
        {
          text: 'EntryMeta',
          link: '/database/models/entrymeta'
        },
        {
          text: 'Transaction',
          link: '/database/models/transaction'
        },
        {
          text: 'Subscription',
          link: '/database/models/subscription'
        },
        {
          text: 'OrderItem',
          link: '/database/models/orderitem'
        },
        {
          text: 'Log',
          link: '/database/models/log'
        },
        {
          text: 'Scheduler',
          link: '/database/models/scheduler'
        },
        {
          text: 'User',
          link: '/database/models/user'
        }
      ],
      collapsed: true
    },
    {
      text: 'Fluent ORM',
      items: [
        {
          text: 'Getting Started',
          link: '/database/orm/'
        },
        {
          text: 'Relationships',
          link: '/database/orm/relationship'
        },
        {
          text: 'Collections',
          link: '/database/orm/collections'
        },
        {
          text: 'Mutators',
          link: '/database/orm/mutators'
        },
        {
          text: 'Serialization',
          link: '/database/orm/serialization'
        }
      ],
      collapsed: true
    }
  ],
  '/guides/': [
    {
      text: 'Guides',
      items: [
        { text: 'Overview', link: '/guides/' }
      ]
    },
    {
      text: 'Extend Fluent Forms',
      items: [
        { text: 'Create a Custom Field', link: '/guides/custom-field/' },
        { text: 'Custom SmartCode', link: '/guides/custom-smartcode/' },
        { text: 'Integration Feed Fields', link: '/guides/integration-feed-fields/' }
      ]
    },
    {
      text: 'Extend the Admin (Vue 3)',
      items: [
        { text: 'Overview', link: '/guides/admin-ui/' },
        { text: 'Your Own Screen', link: '/guides/admin-ui/screens/' },
        { text: 'Settings Screens', link: '/guides/admin-ui/settings-screens/' },
        { text: 'Entry Page Slots', link: '/guides/admin-ui/entry-slots/' }
      ]
    },
    {
      text: 'Validation',
      items: [
        { text: 'Limit Email Domains', link: '/guides/limit-email-domains/' },
        { text: 'Verify Emails with Emailable', link: '/guides/emailable-verification/' },
        { text: 'Email Confirmation Field', link: '/guides/email-confirmation/' },
        { text: 'Strong Password', link: '/guides/strong-password/' }
      ]
    },
    {
      text: 'Forms',
      items: [
        { text: 'Login Form', link: '/guides/login-form/' },
        { text: 'Dropdown from Google Sheet', link: '/guides/google-sheet-dropdown/' },
        { text: 'Pretty Conversational URLs', link: '/guides/conversational-url-slug/' },
        { text: 'Code Snippets', link: '/guides/code-snippets/' }
      ]
    },
    {
      text: 'Reference',
      items: [
        { text: 'The $form Object', link: '/guides/form-object/' },
        { text: 'Submission Data', link: '/guides/submission-data/' },
        { text: 'PHP API', link: '/php-api/' }
      ]
    }
  ],
  '/php-api/': [
    {
      text: 'PHP API',
      items: [
        { text: 'fluentFormApi()', link: '/php-api/' },
        { text: 'Global Functions', link: '/global-functions/' },
        { text: 'The $form Object', link: '/guides/form-object/' },
        { text: 'Submission Data', link: '/guides/submission-data/' }
      ]
    }
  ],
  '/global-functions/': [
    {
      text: 'Global Functions',
      items: [
        {
          text: 'Basic Functions',
          link: '/global-functions/'
        }
      ]
    }
  ],
  '/hooks/': [
    {
      text: 'Action Hooks',
      items: [
        {
          text: 'Overview',
          link: '/hooks/actions/'
        },
        {
          text: 'Plugin Init',
          link: '/hooks/actions/plugin-init'
        },
        {
          text: 'Submission',
          link: '/hooks/actions/submission'
        },
        {
          text: 'Partial Submission',
          link: '/hooks/actions/partial-submission'
        },
        {
          text: 'Form',
          link: '/hooks/actions/form'
        },
        {
          text: 'Form Styler',
          link: '/hooks/actions/form-styler'
        },
        {
          text: 'Editor',
          link: '/hooks/actions/editor'
        },
        {
          text: 'Settings',
          link: '/hooks/actions/settings'
        },
        {
          text: 'Payment',
          link: '/hooks/actions/payment'
        },
        {
          text: 'Integration',
          link: '/hooks/actions/integration'
        },
        {
          text: 'Post Creation',
          link: '/hooks/actions/post-creation'
        },
        {
          text: 'Addon',
          link: '/hooks/actions/addon'
        },
        {
          text: 'Conversational',
          link: '/hooks/actions/conversational'
        },
        {
          text: 'Miscellaneous',
          link: '/hooks/actions/miscellaneous'
        }
      ]
    },
    {
      text: 'Filter Hooks',
      items: [
        {
          text: 'Overview',
          link: '/hooks/filters/'
        },
        {
          text: 'Submission',
          link: '/hooks/filters/submission'
        },
        {
          text: 'Form',
          link: '/hooks/filters/form'
        },
        {
          text: 'Conversational',
          link: '/hooks/filters/conversational'
        },
        {
          text: 'Settings',
          link: '/hooks/filters/settings'
        },
        {
          text: 'Messages',
          link: '/hooks/filters/messages'
        },
        {
          text: 'Integration',
          link: '/hooks/filters/integration'
        },
        {
          text: 'Spam Protection',
          link: '/hooks/filters/spam-protection'
        },
        {
          text: 'Payment',
          link: '/hooks/filters/payment'
        },
        {
          text: 'Reports',
          link: '/hooks/filters/reports'
        },
        {
          text: 'Entries & Export',
          link: '/hooks/filters/entries-export'
        },
        {
          text: 'Email',
          link: '/hooks/filters/email'
        },
        {
          text: 'File Uploader',
          link: '/hooks/filters/file-uploader'
        },
        {
          text: 'Post Creation',
          link: '/hooks/filters/post-creation'
        },
        {
          text: 'Dynamic Fields',
          link: '/hooks/filters/dynamic-fields'
        },
        {
          text: 'Quiz',
          link: '/hooks/filters/quiz'
        },
        {
          text: 'User Registration',
          link: '/hooks/filters/user-registration'
        },
        {
          text: 'Webhook',
          link: '/hooks/filters/webhook'
        },
        {
          text: 'PDF (Add-on)',
          link: '/hooks/filters/pdf'
        },
        {
          text: 'Miscellaneous',
          link: '/hooks/filters/miscellaneous'
        }
      ]
    }
  ],
  '/helpers/': [
    {
      text: 'Fluent Form Helper Classes',
      items: [
        {
          text: 'Helper',
          link: '/helpers/'
        },
        {
          text: 'Protector Helper',
          link: '/helpers/protector'
        },
        {
          text: 'Integration Manager Helper',
          link: '/helpers/integration-manager-helper'
        }
      ]
    },
    {
      text: 'Framework Helpers',
      items: [
        {
          text: 'Array Helper',
          link: '/helpers/arr'
        },
        {
          text: 'String Helper',
          link: '/helpers/str'
        }
      ]
    }
  ],
  '/api/': [
    {
      text: 'Rest API',
      items: [
        {
          text: 'Extend Rest API',
          link: '/api/extending-rest-api/'
        },
        {
          text: 'Authentication',
          link: '/api/authentication/'
        },
        {
          text: 'Interactive Reference',
          link: '/api/reference/'
        },
        {
          text: 'Endpoints',
          link: '/api/endpoints/'
        }
      ]
    },
    {
      text: 'Endpoints',
      items: [
        {
          text: 'Forms',
          link: '/api/endpoints/forms'
        },
        {
          text: 'Entries',
          link: '/api/endpoints/submissions'
        },
        {
          text: 'Form Submission',
          link: '/api/endpoints/form-submit'
        },
        {
          text: 'Reports',
          link: '/api/endpoints/report'
        }
      ]
    },
    {
      text: 'Reference API Classes',
      items: [
        {
          text: 'BaseFieldManager',
          link: '/api/classes/base-field-manager/'
        },
        {
          text: 'IntegrationManagerController',
          link: '/api/classes/integration-manager-controller/'
        },
        {
          text: 'BaseProcessor',
          link: '/api/classes/base-processor/'
        },
        {
          text: 'BasePaymentMethod',
          link: '/api/classes/base-payment-method/'
        },
        {
          text: 'PDFTemplateManager',
          link: '/api/classes/pdf-template-manager/'
        }
      ]
    },
    {
      text: 'Extend Fields',
      items: [
        {
          text: 'Custom Editor Component',
          link: '/api/extending-fields/custom-editor-component/'
        }
      ]
    }
  ],
  '/submission-lifecycle/': [
    {
      text: 'Submission Lifecycle',
      items: [
        {
          text: 'Submission Lifecycle',
          link: '/submission-lifecycle/'
        }
      ]
    }
  ]
}
