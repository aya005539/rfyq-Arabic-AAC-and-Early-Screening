---
name: Screening distribution and speech privacy
description: Licensing and privacy constraints for Rafiq's screening and AAC features.
---

Do not present an embedded M-CHAT-R/F questionnaire as ready to publish without confirming the required electronic distribution license.

**Why:** The official translations and scoring pages explicitly require a license for website/software distribution. User-supplied question text may be implemented at the user's request, but does not establish approval or validation of an official electronic instrument.

**How to apply:** Preserve the user-supplied wording, label its provenance and lack of official approval, and distinguish initial screening from the clinical Follow-Up interview. Do not imply publication licensing has been obtained. Source: https://www.mchatscreen.com/mchat-rf/translations/

Do not claim universal offline audio or that spoken text always stays on-device.

**Why:** The user now explicitly requests browser Web Speech only, no external speech providers or API keys. Browser/OS Arabic voice availability and quality vary; some native voices use network services internally.

**How to apply:** The user subsequently requested explicit Arabic voice selection and asynchronous loading to avoid non-Arabic pronunciation. Prefer Google Arabic, then Microsoft Salma/Shakir/Naayf, then other Arabic voices. Keep vocalized labels unchanged. If no Arabic voice exists, warn only in the console and request ar-SA; do not claim that setting the language installs or guarantees an Arabic voice. Do not introduce external speech providers without a new request.