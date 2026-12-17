# Christmas Light Studio · build 1

A self-contained iPhone Web Bluetooth diagnostic and guarded controller for LED-6-02-00000000. No dependencies, server, telemetry or background loop. Browser access requires a secure top-level context.

## Launch on iPhone

On GitHub Free use a public repository only if you are comfortable publishing its files and history. Settings → Pages → Deploy from a branch → main → / (root) → Save. Wait for the Pages deployment to finish. Copy the published URL into [Bluefy](https://apps.apple.com/hu/app/bluefy-web-ble-browser/id1492822055). The GitHub source viewer does not run the app.

1. In the original app choose Stay on. Leave brightness unchanged. Disconnect and close that app and nRF Connect. Keep Bluetooth enabled, allow Bluefy Bluetooth and keep the page foregrounded.
2. Connect lights → LED-6-02-00000000. If missing, use GATT explorer → Choose without name filter. The app checks the name exactly before enabling writes. Discovery reads available FFF1/2/5 and standard manufacturer, model, firmware and hardware fields. No command on connect. A blank or all-zero FFF1 read does not rule out command support.
3. Check settings once. Review and approve the FFF4 notification subscription and FFF1 query. Expect no lighting change and an 18-byte report ending in 03 40 for a single Stay on selection (theme 02 also possible). Record All colours or the actual result. Save the log. If incompatible, stop and inspect the raw reply before doing anything else. A timeout disconnects the session. No automatic retries.
4. Only after a matching report, optional second check: set Phasing once if flashing is acceptable. Look for red/yellow alternating with green/blue. Record the result. Check settings again for the mode bit 02. Restore first effect while connected or use LightApp. The first mode snapshot lasts one connection. It does not restore brightness, power or timers.
5. Copy JSON or export before closing the page. Share privately after reviewing the data. Logs are limited to 500 records. Power checks are optional and can alter the clock. Do not use them if that is undesirable.

If the web browser fails, use nRF Connect. Connect, expand FFF0, verify FFF1 supports Write and FFF4 supports Notify. Subscribe to FFF4. To perform the same low-risk compatibility check, write hex 02 00 00 once with response to FFF1. Do not send as text. Capture the FFF4 notification, not the FFF1 read. Stop on any unexpected effect. Disconnect, reopen the original app and select Stay on. A normal power cycle can release a stuck connection, but may not undo saved settings.

## Protocol and evidence

Based on [WouterJN's protocol notes](https://github.com/WouterJN/homeassistant-ble-christmas-lights/blob/main/docs/PROTOCOL.md) and [implementation](https://github.com/WouterJN/homeassistant-ble-christmas-lights/blob/main/custom_components/ble_christmas_lights/protocol.py), derived upstream from Android com.novolink.lightapp 2.2. The Android package and iPhone installation have not been independently matched to this specific unit. No independent APK or firmware analysis in this build.

Expand each short UUID as 0000xxxx-0000-1000-8000-00805f9b34fb. FFF0 hosts FFF1 writes with response and FFF4 notifications. FFF3 is untouched. No QR exchange, pairing, CRC or checksum is documented for these commands. A header contains opcode, query/set and payload length. Values below are hexadecimal.

| Operation | Packet | Meaning |
|---|---|---|
| Settings | 02 00 00 | Expect 02 00 0F, brightness, three 4-byte timer ranges, theme and mask |
| Brightness | 03 01 01 bb | 0A to 63 inclusive |
| Effect | 05 01 02 03 mm | 01 Wave, 02 Phasing, 04 Fade away in phase, 08 Twinkling in phase, 10 Fade away, 20 Fast twinkling, 40 Stay on |
| Auto | 05 01 02 01 80 | Cycle effects |
| Power query | 00 00 03 hh mm ss | Sends local time and may set clock. Expect 00 00 02 pp 00 |
| Power toggle | 01 01 01 pp | Toggle bit 0, preserve timer bit 1 from power response |

Theme 02 is program selection, 03 manual selection. Combining mode bits cycles effects. There is no documented per-colour program or pause command in this reference. Timer writes (04), defaults (07), bulk settings (08), unknown opcodes and unsolicited packets are excluded from controls. The transport supports both write variants, but this profile requires response. Subscription changes use the browser API. Each approved operation runs exclusively with pacing and duplicate suppression. A busy session rejects overlapping actions. No automatic control until a validated response. Acknowledgement is transport evidence only.

## Engineering log · 2026-12-17

- Owner observations: all four steady in Stay on, alternating red/yellow and green/blue in Phasing. FFF1 initially 20 zero bytes.
- Hypothesis: the firmware can alternate two groups internally. Independent static selection over BLE remains unknown. No wiring assumption.
- Verified commands on this unit: none. Failed physical tests: none reported in this build.
- Software checks: V8 mock GATT tests cover read-first, settings reply, mode write, disconnect, timer bit preservation, packet rejection and every brightness byte. No iOS or physical controller run yet.
- Next evidence: FFF4 settings report and first physical observation. Check model and firmware reads for a more specific protocol. Do not infer direct channels from animation bits.
- Persistence remains untested. If a steady two-colour mode is found, observe for at least 60 seconds at each stage: connected, disconnected, browser closed, phone locked, reconnected without sending commands, normal power cycle. Record each result, exporting before leaving the page. No Apple Home integration in this build.
