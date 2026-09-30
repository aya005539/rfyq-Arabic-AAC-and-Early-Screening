---
name: Screening distribution and speech privacy
description: Licensing and privacy constraints for Rafiq's screening and AAC features.
---

Do not present an embedded M-CHAT-R/F questionnaire as ready to publish without confirming the required electronic distribution license.

**Why:** The official translations and scoring pages explicitly require a license for website/software distribution. User-supplied question text may be implemented at the user's request, but does not establish approval or validation of an official electronic instrument.

**How to apply:** Preserve the user-supplied wording and distinguish initial screening from the clinical Follow-Up interview. The user explicitly requested removing the extra provenance paragraph and redundant report disclaimer; retain the main medical disclaimer and official license inquiry link rather than restoring duplicate blocks. Do not imply publication licensing has been obtained. Source: https://www.mchatscreen.com/mchat-rf/translations/

Do not claim universal offline audio or that native spoken text always stays on-device.

**Why:** The user explicitly restored an embedded client-side eSpeak NG Arabic TTS fallback. Browser/OS Arabic voice availability and quality vary; some native voices use network services internally. The embedded fallback stays on-device after its assets have downloaded, but offline availability requires those assets to be cached first.

**How to apply:** Prefer Google Arabic, then Microsoft Salma/Shakir/Naayf, then other Arabic voices; if unavailable or native playback fails/times out, synthesize with bundled espeak-ng@1.0.2 WASM on-device. Do not request a non-Arabic default browser voice. Keep visible vocalized labels unchanged. Never introduce external speech APIs/providers or keys. Distribute the full GPL license and source/build notices with the embedded engine; accurately distinguish native voice network behavior from bundled fallback behavior.