# Changelog

All notable changes to the **free** code in this repository (`registry/`, `@expokit/cli`, `expo-charts`)
are listed here. This file is updated when the maintainer syncs from the private monorepo or publishes to npm.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- [Carousel Wallet](https://expokit.in/docs/components/carousel-wallet) by [jeetvani](https://github.com/jeetvani) lets you swipe between cards and compare rewards. Available in `@expokit/cli` 0.8.1.

- `theme-transition`: a dark mode toggle that reveals the new theme in a circle from the button.

### Changed

- `expo-charts` ships ES2020 output and shares TypeScript helpers through `tslib` instead of copying them into every file.
- The CLI includes the weather day switcher with bottom navigation and updated component documentation.
- Charts use a refreshed light and dark palette, lighter card titles and a default corner radius of 20. Use `ChartProvider` to customize these defaults.

- Docs for contributors: `CONTRIBUTING.md`, `docs/adding-a-free-component.md`, `docs/AI.md`, `AGENTS.md`.
- Commit subjects now describe changes to components, CLI commands and chart options. Release messages include the version alongside the changes when both ship together.

---

Older history is in [Git commits](https://github.com/ExpoKit/ExpoKit/commits/main). Release tags on npm:
[`@expokit/cli`](https://www.npmjs.com/package/@expokit/cli?activeTab=versions),
[`expo-charts`](https://www.npmjs.com/package/expo-charts?activeTab=versions).
