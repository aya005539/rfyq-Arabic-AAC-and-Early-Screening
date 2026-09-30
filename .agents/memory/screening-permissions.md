---
name: Screening distribution and speech privacy
description: Licensing and privacy constraints for Rafiq's screening and AAC features.
---

Do not present an embedded M-CHAT-R/F questionnaire as ready to publish without confirming the required electronic distribution license.

**Why:** The official translations and scoring pages explicitly require a license for website/software distribution. User-supplied question text may be implemented at the user's request, but does not establish approval or validation of an official electronic instrument.

**How to apply:** Preserve the user-supplied wording, label its provenance and lack of official approval, and distinguish initial screening from the clinical Follow-Up interview. Do not imply publication licensing has been obtained. Source: https://www.mchatscreen.com/mchat-rf/translations/

Do not claim universal offline audio or that spoken text always stays on-device.

**Why:** The user subsequently explicitly requested ResponsiveVoice-first speech with native ar-SA fallback, replacing Google and the embedded engine. FREE_KEY previously returned “key not valid”; no cross-device or natural-voice guarantee is possible.

**How to apply:** Disclose spoken-text sharing with ResponsiveVoice in existing copy. Use cleaned speech text without changing vocalized display labels. Preserve native fallback and no on-screen playback errors. Do not claim the supplied placeholder authorizes provider access or guarantees offline speech.

Preserve the embedded engine's license notices and review GPL distribution obligations before distributing a modified engine or changing the product's licensing.

**Why:** The Arabic-capable eSpeak NG WebAssembly fallback is GPL-3.0-or-later, not a permissively licensed browser library.

**How to apply:** Retain the upstream source/build links and full license with the shipped assets.