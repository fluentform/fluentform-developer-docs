<div align="center">
    <img style="margin-top: 50px;" width="300" src="https://fluentforms.com/wp-content/uploads/2021/04/fluent_forms_Logo.png" alt="Fluent Forms Logo">
</div>

# Fluent Forms Developers Docs

Resources and tutorials for Fluent Forms developers.

## Documentation

Check out our developer resources: 

* [Fluent Forms Developers](https://developers.fluentforms.com/)

## Development

```bash
npm install
npm run dev      # local server with hot reload
npm run build    # static site in src/.vuepress/dist
npm run preview  # serve the built site
```

The site is built with [VitePress](https://vitepress.dev). Pages live in `src/`, the site config in `src/.vitepress/config.mts`, and the sidebars in `src/.vitepress/sidebar.mts`.

## Release version

The Fluent Forms 7 release version (7.0 or 7.0.0) is set once, as `RELEASE_7`, in `src/.vitepress/versions.mts`. Pages write it as `%RELEASE_7%`; the build fills it in on pages, badges, search, the Markdown copies and the upgrade guide's URL (`/upgrade-guide/<version>/`).

## Keeping the reference current

Both scripts read the plugin source. Use the public [Fluent Forms repository](https://github.com/fluentform/fluentform) at the release tag the docs ship with:

```bash
git clone --depth 1 --branch v6.2.17 https://github.com/fluentform/fluentform.git ../fluentform-release

# Regenerate the REST reference from the plugin's route file
npm run openapi -- ../fluentform-release

# Hooks that are undocumented, documented but never fired, or documented twice
npm run hooks:coverage -- ../fluentform-release

# Add installed Fluent Forms Pro and Fluent Forms PDF folders to check their hooks too
npm run hooks:coverage -- ../fluentform-release /path/to/wp-content/plugins/fluentformpro /path/to/wp-content/plugins/fluentforms-pdf

# The full list, with each hook's first call site
npm run hooks:coverage -- ../fluentform-release --json report.json
```

Each script checks its own count against an independent count of the source, and stops if they disagree.
