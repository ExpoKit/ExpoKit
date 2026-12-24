<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://expokit.in/logo-mark-light.svg">
    <img src="https://expokit.in/logo-mark.svg" alt="ExpoKit" height="72">
  </picture>
</p>

<h1 align="center">ExpoKit</h1>

<p align="center">
  A React Native UI library for Expo: animated components, screens and charts you copy into your app.
  <br>
  <a href="https://expokit.in">Website</a> ·
  <a href="https://expokit.in/docs">Docs</a> ·
  <a href="https://www.npmjs.com/package/@expokit/cli">CLI on npm</a> ·
  <a href="https://www.npmjs.com/package/expo-charts">expo-charts on npm</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@expokit/cli"><img src="https://img.shields.io/npm/v/@expokit/cli?label=%40expokit%2Fcli" alt="@expokit/cli on npm"></a>
  <a href="https://www.npmjs.com/package/expo-charts"><img src="https://img.shields.io/npm/v/expo-charts?label=expo-charts" alt="expo-charts on npm"></a>
  <a href="https://github.com/ExpoKit/ExpoKit/actions/workflows/ci.yml"><img src="https://github.com/ExpoKit/ExpoKit/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://scorecard.dev/viewer/?uri=github.com/ExpoKit/ExpoKit"><img src="https://api.scorecard.dev/projects/github.com/ExpoKit/ExpoKit/badge" alt="OpenSSF Scorecard"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://expokit.in/components"><img src="https://expokit.in/readme/components.jpg?v=2" alt="Weather tabs, Studio Dial, traffic chart, Rocker Switch, avatar picker and a photo stack" width="800"></a>
</p>

## Quick start

In your Expo app's folder:

```bash
npx @expokit/cli@latest init
npx @expokit/cli@latest add button otp-input
```

## Explore the kit

<p align="center">
  <a href="https://expokit.in/screens"><img src="https://expokit.in/readme/screens.jpg?v=2" alt="ExpoKit dashboard, invoice signing and checkout screens" width="800"></a>
</p>

[Explore screens](https://expokit.in/screens) · [3D controls](https://expokit.in/3d) · [Liquid Glass](https://expokit.in/glass)

<p align="center">
  <a href="https://expokit.in/charts"><img src="https://expokit.in/readme/charts.gif?v=2" alt="Scrubbing a visitor chart, comparing monthly expenses and dragging the performance gauge" width="800"></a>
</p>

[Try on your phone](https://expokit.in/docs/run-on-your-phone) · [Browse components](https://expokit.in/docs/components) · [Charts](https://expokit.in/docs/charts) · [Release notes](https://expokit.in/docs/changelog)

Try the [bottom navigation](https://expokit.in/docs/components/bottom-nav) in the browser, then install it in an initialized Expo app.

```bash
npx @expokit/cli@latest add bottom-nav
```

Free items ship with the CLI. You can preview Pro items such as Studio Dial and Invoice Signing without signing in. To install their source, use `npx @expokit/cli@latest login` with a token from your [account](https://expokit.in/account).

## What is ExpoKit?

ExpoKit works like shadcn/ui for mobile: instead of installing a UI library, the CLI copies each component's source
into your app. You get readable, typed files you own and can change however you like.

- **Built for touch** — springs, drag gestures, squash and stretch, haptics-ready feedback
- **Runs everywhere** — iOS, Android, web and Expo Go, with plain React Native `Animated` and `react-native-svg`
- **One theme** — light and dark built in; one `KitProvider` re-skins every component
- **Accessible** — roles, states and labels for VoiceOver and TalkBack, 44pt touch targets
- **AI-ready** — an MCP server and a Claude Code plugin let your editor find and add components for you

## What's in this repo

| Folder | What |
| --- | --- |
| `registry/` | The free components, charts and templates — each with its source, props (`item.json`) and demos |
| `packages/cli` | `@expokit/cli`, the CLI that adds components to your app |
| `packages/charts` | `expo-charts`, animated and interactive charts |
| `skills/`, `.claude-plugin/` | The ExpoKit skill and Claude Code plugin |
| `CONTRIBUTING.md`, `docs/` | How to report bugs, submit patches and use AI tools with ExpoKit |

[ExpoKit Pro](https://expokit.in/pricing) adds 3D and Liquid Glass components, full-screen blocks and more
charts. Pro source is not in this repository.

## Docs

Installation, live previews, props, theming and AI setup for every component:
**[expokit.in/docs](https://expokit.in/docs)**

## Contributing

This is a **read-only mirror**: pull requests from forks are closed. Read
**[CONTRIBUTING.md](https://github.com/ExpoKit/ExpoKit/blob/main/CONTRIBUTING.md)** — bugs, component requests and patches
via issues ([submit a patch](https://github.com/ExpoKit/ExpoKit/issues/new?template=submit_patch.yml)).

## Feedback

Found a bug or want a component? [Open an issue](https://github.com/ExpoKit/ExpoKit/issues/new/choose).

## Security

- **No runtime dependencies** — neither `@expokit/cli` nor `expo-charts` installs anything else (`expo-charts` only
  has peer dependencies), and neither runs install scripts.
- **Source in the open** — every published version is built from the code in this repository.
- **Checked continuously** — CI, [CodeQL](.github/workflows/codeql.yml) and
  [OpenSSF Scorecard](https://scorecard.dev/viewer/?uri=github.com/ExpoKit/ExpoKit) run on every change.

Found a vulnerability? Please report it privately — see [SECURITY.md](SECURITY.md).

## Community

- X: [@expo_kit](https://x.com/expo_kit)
- Instagram: [@expokit.in](https://www.instagram.com/expokit.in/)
- Email: [work@karandev.in](mailto:work@karandev.in)

## Sponsors

ExpoKit is built by one developer. [Become a sponsor →](https://expokit.in/pricing#sponsor) — Pro forever, priority on your component requests, and your name here.

## License

[MIT](LICENSE) © Karan (anshkaran7) — covers everything in this repository. ExpoKit Pro items are not part of it:
they are sold separately under the terms at https://expokit.in/terms. The ExpoKit name and logo are not
licensed for use as your own branding.
