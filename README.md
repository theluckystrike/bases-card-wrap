# Bases Card Wrap

Bases Card Wrap shows long property values on more than one line in the cards view of Obsidian Bases. In the core cards view, each property gets one line. A long quote, title or summary stops after a few words. With this plugin you choose, for each view of a base, how many lines each property gets: from 1 to 10 lines with an ellipsis at the cut, or a box of up to 10 lines that shows the full value and scrolls for the rest.

The plugin changes how the core cards view looks. It does not add a new view type, and it does not change your notes or your .base files. Every card in a view keeps one height, so the grid stays in rows.

The rules for each view are free. Pro adds a vault default rule for each cards view that has no rule of its own. The vault default also covers base code blocks.

## Features

### Without a rule

In the core cards view, each quote stops at the end of the first line.

<img src="https://raw.githubusercontent.com/theluckystrike/bases-card-wrap/HEAD/docs/without-plugin.png" alt="Core cards view where each quote is cut off after one line" width="720">

### A number of lines for each property

Give the title 2 lines and the quote 4 lines. The text wraps, and an ellipsis shows where it stops. The other properties keep one line of text. All cards in the view get the same height, and each row of cards starts below the row above.

<img src="https://raw.githubusercontent.com/theluckystrike/bases-card-wrap/HEAD/docs/clamp-lines.png" alt="Cards with the title on 2 lines and the quote on 4 lines" width="720">

### The full value

The wrap mode shows the value to its end in a box of up to 10 lines. When the value is longer than the box, scroll inside the box to read the rest. The test suite checks that a quote of about 40 words fits in a box of 10 lines on a card of the default size.

<img src="https://raw.githubusercontent.com/theluckystrike/bases-card-wrap/HEAD/docs/full-value.png" alt="Cards where each quote wraps to the end of the value" width="720">

### One rule for each view

Run the command "Set card wrap for this view" in a base. A window opens with one row for all properties and one row for each property of the view, in the order of the cards. The first property is the card title. A change shows on the cards at once. Other views of the same base keep their own rules. When a rule belongs to a property that is not on the cards, for example after you rename the property, the window shows it in its own row. Select the trash icon to delete that rule.

<img src="https://raw.githubusercontent.com/theluckystrike/bases-card-wrap/HEAD/docs/rule-modal.png" alt="The rule window with a row for each property of the view" width="720">

### Bases embedded in notes

The rule of a view also applies where you embed the base in a note, such as `![[Quotes.base#Quotes]]`. It works in Reading view and in Live Preview.

<img src="https://raw.githubusercontent.com/theluckystrike/bases-card-wrap/HEAD/docs/embedded-base.png" alt="An embedded base in a note with the same 4-line quotes" width="720">

### Saved rules in the settings

The settings list each view that has a rule. Select a row to edit the rule. Delete a row to get the core look back for that view.

<img src="https://raw.githubusercontent.com/theluckystrike/bases-card-wrap/HEAD/docs/settings.png" alt="Plugin settings with the list of saved views" width="720">

### Before and after

<img src="https://raw.githubusercontent.com/theluckystrike/bases-card-wrap/HEAD/docs/card-wrap.gif" alt="One view goes from one line to 2 lines, 4 lines and the full value" width="720">

## Install

1. Open Settings, then Community plugins.
2. Select Browse and search for "Bases Card Wrap".
3. Select Install, then Enable.

The plugin needs Obsidian 1.13.4 or later. It is not desktop only, and it uses no desktop API. The tests run on desktop Obsidian 1.13.4 and the latest public version. On the latest version, a test in mobile emulation checks that a rule wraps the quote and the cards do not overlap. The emulation is not a real phone.

## Usage

1. Open a base file and select a cards view.
2. Open the command palette and run "Set card wrap for this view".
3. In the row "All properties", select a mode. Or select a mode in the row of one property.
4. For "Wrap up to a number of lines", select the number of lines.
5. Close the window. The plugin saves each change at once.

The command also works in a note that embeds a base. It opens the rule of the first embedded cards view.

To switch modes faster, run "Cycle card wrap mode for this view" from the command palette (or assign a hotkey to it). Each run steps the view through clamped lines, scrollable wrap, and back to one line while keeping any per-property rules intact.

A property row can also say "Same as all properties". Then the property uses the mode of the "All properties" row.

## Settings

- Saved views: one row for each view with a rule. The row shows the base file, the view name and the rule. Select the row to edit it. Delete the row to remove the rule.
- Vault default (Pro): the rule for each cards view that has no rule of its own.

The plugin keeps the rules in its own data file in your vault, under the base path and the view name. When you rename or move a base file or its folder, the rule moves with it. When you rename a view in the base, the rule moves to the new name.

## Pro

Pro adds a vault default rule. It applies to each cards view that has no rule of its own, also in base code blocks. A base code block has no file, so the free rules for each view do not reach it.

## FAQ

### Why is there empty space under short values?

The core cards view gives every card in a view one height, and it draws only the cards that are on the screen. This keeps a base with thousands of notes fast. Core also gives all properties after the title one shared height. The plugin keeps this design, so each property after the title gets the space of the largest line count in the view. A property with one line, or a short value, leaves empty space below it. The title has its own height. To keep cards short, give the long property the lines and put it last, or hide properties that you do not need on the cards.

### Does it change my .base files or notes?

No. The .base file format has no documented key for styles, so the plugin does not write one. The rules stay in the data file of the plugin.

### Why is a property still on one line?

Check that the view is a cards view and that the rule belongs to this view. A rule belongs to one view of one base file. A base code block uses only the Pro vault default. The plugin styles the first 40 properties of a card.

### Does it work with dates, lists and links?

Yes. The plugin changes the line count and the wrap of the value line. A date, a list or a link keeps its core look. The test suite checks that a date shows the same text with and without a rule.

## NoteMods Pro

One sponsorship activates Pro in this plugin and across every NoteMods plugin. After 150 licenses sold, the founding tier is closed. Pick [$29 once for lifetime Pro](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690565&frequency=one-time) before the next tier moves to $49 and then $79, or start with [$9/mo monthly (cancel anytime)](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690564&frequency=recurring).

| Plan | Price | Included |
| --- | --- | --- |
| Free | $0 | Core features with no account required |
| NoteMods Pro lifetime | $29 once (next tier $49, then $79) | All Pro features in this plugin and every NoteMods plugin |
| NoteMods Pro monthly | $9/mo (cancel anytime) | All Pro features in this plugin and every NoteMods plugin |

See the [NoteMods starter vault](https://notemods.com/starter-vault/), browse [NoteMods tools](https://notemods.com/tools/), or follow the [quick install guide](https://notemods.com/install-now/).

## Payment, account and network

The core features are free. Pro features need a GitHub Sponsors sponsorship of theluckystrike: $9 a month or more, or $29 once. A total payment of $29 meets the payment requirement for Pro without further payment. Sign-in and the checks below still apply. Your notes stay readable and editable with or without Pro.

[One payment turns on Pro in every NoteMods plugin](https://notemods.com/pro/).

GitHub handles the payment. Sponsor at https://notemods.com/pro/go?p=bases-card-wrap&s=readme. You need no account for the free features. Pro needs the GitHub account that sponsors.

Until you select "Sign in with GitHub" in the settings, Bases Card Wrap makes no network requests. Sign in uses the GitHub device flow. Bases Card Wrap sends its public client ID and the scope `read:user` to `https://github.com/login/device/code` and shows you a code. While you enter the code at https://github.com/login/device, it asks `https://github.com/login/oauth/access_token` every few seconds to check the sign-in status. The scope permits profile reads only. GitHub needs this access to show the sponsorship tier. It grants no repository scope and no write access.

After sign in, Bases Card Wrap sends one query to `https://api.github.com/graphql`. It checks if the signed-in account sponsors theluckystrike. It asks for the tier and the total payment to theluckystrike. The plugin reuses a successful check for 7 days. Failed checks can retry after 6 hours. Select Refresh to request an earlier check. It sends no note content, file names or other vault data, and it has no telemetry.

After a successful check, Pro can work offline for up to 14 days. Sign out or a negative sponsorship answer turns Pro off. The plugin stores the GitHub token through the secret storage API of Obsidian. It does not put the token in its saved settings or its local sponsorship data. The local storage of this device keeps your GitHub login, the tier and the time of the last check. Sign out clears the token. You can also revoke the access in your GitHub settings, under Applications.

## Support

Report a problem or ask for a feature at https://github.com/theluckystrike/bases-card-wrap/issues. Tell us your Obsidian version, the view type and the rule that you set.

## 30-second workflow quickstart

1. Open a `.base` file in a cards view and run "Set card wrap for this view" from the command palette.
2. Pick 1 to 10 lines (or full scrollable wrap) for any long property row.
3. Close the modal to save. Cards in that view and its note embeds update right away.

## Free and Pro comparison

| Feature | Free | NoteMods Pro ($29 once or $9 monthly) |
| --- | --- | --- |
| Core plugin workflow | Included | Included |
| Saved presets and Pro options | Limited | Included across all 278+ NoteMods plugins |
| Activation method | None needed | Instant GitHub sign-in with no license keys |
| Obsidian Starter Vaults | [35 free Starter Vaults](https://notemods.com/starter-vault/) | [35 free Starter Vaults](https://notemods.com/starter-vault/) |

- [Get lifetime Pro ($29 once)](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690565&frequency=one-time)
- [Start monthly Pro ($9/mo, cancel anytime)](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690564&frequency=recurring)
- [Try 60 free Obsidian browser tools](https://notemods.com/tools/)
- [Download 35 Obsidian Starter Vaults](https://notemods.com/starter-vault/)

## Need a custom Obsidian plugin for work

Need a custom plugin or workflow adjustment for your team? [NoteMods Custom](https://notemods.com/custom/) offers a $199 tweak, a $999 sprint, or a $9,999 same-day dedicated build. For Pro options across all NoteMods plugins, check out [NoteMods Pro](https://notemods.com/pro/) at $9/mo monthly or $29 lifetime.
