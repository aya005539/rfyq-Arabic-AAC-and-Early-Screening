---
name: Screening distribution and speech privacy
description: Licensing and privacy constraints for Rafiq's screening and AAC features.
---

Do not present an embedded M-CHAT-R/F questionnaire as ready to publish without confirming the required electronic distribution license.

**Why:** The official translations and scoring pages explicitly require a license for website/software distribution. User-supplied question text may be implemented at the user's request, but does not establish approval or validation of an official electronic instrument.

**How to apply:** Preserve the user-supplied wording, label its provenance and lack of official approval, and distinguish initial screening from the clinical Follow-Up interview. Do not imply publication licensing has been obtained. Source: https://www.mchatscreen.com/mchat-rf/translations/

Do not claim universal offline audio or that spoken text always stays on-device.

**Why:** The user rejected both ResponsiveVoice authorization and Google's public audio URLs after browser blocking issues. They require native Arabic speech followed by an embedded client-side engine, no external TTS requests, and no on-screen playback errors. Native OS voices may themselves be network-backed.

**How to apply:** Keep fallback assets same-origin and available to the offline cache. Do not reintroduce cloud TTS URLs or API keys. Unlock Web Audio synchronously from user gestures, before synthesis awaits. Browser start events cannot detect physical silence or muted speakers. The embedded engine sounds synthetic; do not promise a natural voice or universal offline operation before assets are downloaded.

Preserve the embedded engine's license notices and review GPL distribution obligations before distributing a modified engine or changing the product's licensing.

**Why:** The Arabic-capable eSpeak NG WebAssembly fallback is GPL-3.0-or-later, not a permissively licensed browser library.

**How to apply:** Retain the upstream source/build links and full license with the shipped assets.