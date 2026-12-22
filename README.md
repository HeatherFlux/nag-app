# nag-app

Deliberately bare-bones Expo / React Native app (iOS + Android, one codebase). It does only this:

1. **Sign in** (server URL + email + password, or create an account)
2. **Add a puck** – creates the device on the server, then hands Wi-Fi name/password, server URL and the device token to the
   ESP32 **over Bluetooth LE** (no joining the puck's own Wi-Fi, no captive page)
3. **Manage pucks** – rename, set what item it is, add/edit/delete schedules, remove
4. **Receive push notifications** (registers an Expo push token with the backend as a `push` channel)

Nothing else. History, dashboards, settings etc. are intentionally absent.

## License

- **Code** (source, firmware, scripts, config) is licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE).
- **Documentation and design files** (READMEs, ARCHITECTURE.md, SUMMARY.md, DECISIONS.md, diagrams, hardware/3D-printable designs) are licensed under [CC BY-NC-SA 4.0](LICENSE-docs).

You may use, study, remix and share this for non-commercial purposes. Commercial use is not permitted: you may not sell it or build a commercial product from it. To ask about anything else, contact the repository owner.

> **Untested on devices.** Logic (`src/protocol.ts`) has unit tests and the code type-checks, but the app has not been run on
> a phone or simulator in this environment, and BLE provisioning has not been exercised against real hardware.

## Run

BLE and push need native code, so use a **development build**, not Expo Go:

```bash
pnpm install
cp .env.example .env              # optional default server URL
pnpm exec expo prebuild           # generates ios/ android/ (git-ignored)
pnpm ios        # or: pnpm android   (needs Xcode / Android Studio; BLE needs a physical phone)
pnpm typecheck && pnpm test
```

Push: run `eas init` and put your EAS project id in `app.json → expo.extra.eas.projectId`; upload APNs key / FCM credentials with
`eas credentials`. Expo's push service then delivers to both platforms; the backend only needs the Expo token. Change the
bundle identifier / package (`com.example.nag`) to your own.

The server URL entered at sign-in is also what the puck will call, so it must be reachable from the home Wi-Fi
(LAN IP or public domain – not `localhost`). Provisioning protocol: see `../ARCHITECTURE.md` and `src/protocol.ts`.

Design notes: `src/api.ts` is a ~50-line client instead of depending on `nag-sdk`, so the app has no cross-folder dependency
and Metro needs no monorepo config. Navigation is a single `useState` route; there is no navigation library.
