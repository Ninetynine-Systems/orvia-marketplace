# Orvia Marketplace

The apps in the Orvia Marketplace, and the list that phones read to show them.

```
apps/<folder>/            one app each, with its manifest.json
marketplace.json          which app is shown first
list.json                 one small row for each app
details/                  the longer text and the access of each app
pictures/                 icons and screenshots
```

`list.json`, `details/` and `pictures/` are made by a tool. Do not edit them by hand.

## Change an app or add one

1. Change or add its folder in `apps/`, and commit it. The list points at that commit.
2. In a copy of the Orvia repository, run:

   ```bash
   python3 -B scripts/marketplace-list.py <this folder> --repository https://github.com/Ninetynine-Systems/orvia-marketplace
   ```

3. Commit the files it made, and push.

The tool checks every app. It names an app that does not pass under `skipped` and leaves it out of the list.
