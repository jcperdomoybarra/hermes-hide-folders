# hide-folders

A Hermes Desktop plugin: one button above an agent's project folders that hides or shows them all.
Nothing is archived or deleted. The label follows the app language.

## Install or restore (on the computer running the Desktop app)

    hermes plugins install jcperdomoybarra/hermes-hide-folders --enable --force

Then reopen the app, or run "Reload desktop plugins" from the command palette.

## If a Hermes update breaks it

The folders simply show as usual. The plugin relies on two markers in the app:
`data-slot="portal-agent-projects"` and `data-slot="portal-project-item"`
(source: `apps/desktop/src/app/chat/sidebar/portal/portal-agent-projects.tsx`).
`check.sh <hermes-agent dir>` prints a warning when either is gone; update the two
selectors at the top of `desktop/plugin.js`, push, and run the command above.

## Remove

    hermes plugins remove hide-folders
