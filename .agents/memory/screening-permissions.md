---
name: Screening distribution and speech privacy
description: Licensing and privacy constraints for Rafiq's screening and AAC features.
---

Do not present an embedded M-CHAT-R/F questionnaire as ready to publish without confirming the required electronic distribution license.

**Why:** The official translations and scoring pages explicitly require a license for website/software distribution. The initial build uses a link to the official Arabic PDF and a clearly labeled manually entered score instead. This is a limitation, not completion of the requested interactive questionnaire.

**How to apply:** If embedding is requested later, confirm permission first, preserve authorized wording and attribution, and distinguish initial screening from the clinical Follow-Up interview. Source: https://www.mchatscreen.com/mchat-rf/translations/

Keep cloud speech opt-in and do not claim universal offline audio.

**Why:** Cloud speech sends text off-device, conflicting with the requested privacy guarantee, and unofficial public TTS endpoints do not provide reliable cross-browser playback.

**How to apply:** Prefer local Arabic voices, expose unsupported/error states, and disclose internet and text-sharing requirements before implementing a supported cloud provider.