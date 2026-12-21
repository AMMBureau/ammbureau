# Round417 — Uganda PDPO deadline and AI security baseline update

**Date:** 21 December 2026  
**Repository:** AMMBureau/ammbureau  
**Base:** `20dea940eba389968bac707b1d0062936fbca7ef`  
**Release status:** Production NO-GO.

## 1. Uganda PDPO reporting is now a past-deadline verification item

The PDPO Knowledge Center and annual-report notice state that registered data controllers, data collectors and data processors must prepare and submit annual Data Protection and Privacy Compliance Reports by **23 November 2026**. This date has passed as of this checkpoint.

Official references:
- PDPO Knowledge Center: https://pdpo.go.ug/knowledge-center
- PDPO annual report notice/template: https://pdpo.go.ug/media/2024/01/Data-Controller-Processor-Annual-Compliance-Report-Template.pdf
- PDPO guidance note: https://pdpo.go.ug/media/2024/01/Guidance-Note-on-Completion-of-the-Annual-DPP-Compliance-Report.pdf

Regulation 50 requires registered organisations to submit within 90 days after the end of each financial year a summary of complaints and their status, and data breaches and actions taken. PDPO's published notice sets the 23 November 2026 submission deadline.

**Required AMMB action:** verify directly with PDPO whether AMMB is registered as controller, collector or processor; confirm applicable reporting scope; locate the filing receipt if submitted; and if overdue, contact PDPO for corrective filing instructions. This repository research does not establish AMMB's registration or filing status. Do not mark this legal obligation complete without documentary evidence.

Official registration portal and guidance: https://pdpo.go.ug/

## 2. International transfer and sensitive data

Maintain the Uganda Data Protection and Privacy Act 2019 and Data Protection and Privacy Regulations 2021 as launch gates. Map data location and onward access for primary database, backups, logs, support, analytics, messaging, AI/model providers and subprocessors. Regulation 30 requires an adequacy or consent basis for relevant transfers and express consent for onward transfer/processing in another third country.

Religious beliefs and sexual-life information are special personal data under the Act. AMMB must use purpose limitation, field-level consent, minimisation, restricted access, retention schedules, deletion evidence and meaningful rights handling. Automated significant decisions need notice, review and contestability controls. Obtain Uganda counsel/PDPO guidance before production transfer or consequential AI use.

## 3. Current AI/application security standards

As checked against the upstream OWASP project on 21 December 2026:
- **OWASP AISVS 1.01** is the latest stable release.
- AISVS 1.01 contains 213 active chapter requirements and 69 Appendix C requirements.
- **AISVS 1.02** is the only active development release; 2.0 is deferred.
- **OWASP ASVS 5.0.0** is the current stable application-security baseline.
- AISVS is AI-specific and explicitly complements ASVS; it does not replace general application, infrastructure or supply-chain verification.
- Use NIST AI RMF for governance and risk management; AISVS for testable technical controls; OWASP ASVS for general application security.

Primary sources:
- AISVS project and version policy: https://github.com/OWASP/AISVS
- AISVS releases: https://github.com/OWASP/AISVS/releases
- AISVS release policy: https://github.com/OWASP/AISVS/blob/main/RELEASE.md
- ASVS 5.0.0: https://github.com/OWASP/ASVS

For AMMB, map agent identity, tenant isolation, prompt/context handling, memory/RAG, tool allowlists, approval scope, credential handling, MCP integrations, output validation, monitoring, incident response and safe shutdown to version-pinned AISVS controls. Require ASVS verification at the matching assurance level.

## 4. Implementation implications

Add explicit requirement traceability for:
1. PDPO registration certificate and organisation role mapping.
2. Annual report applicability, report artifact, submission timestamp and PDPO receipt.
3. Data-location and onward-transfer register, including AI/model providers and subprocessors.
4. Sensitive-data inventory, lawful basis/consent and field-level visibility.
5. Automated decision inventory, notice, human review and appeal path.
6. AISVS v1.01 control-to-test map and ASVS 5.0.0 control-to-test map.
7. Independent evidence for all claimed compliance; no self-attestation as production acceptance.

## 5. Release boundary

No claim of PDPO registration, annual filing, transfer adequacy, legal compliance, AISVS/ASVS certification or production readiness is made by this document. The 97 AMMB requirements remain UNVERIFIED / NOT ACCEPTED; production remains NO-GO until source integration, reproducible builds, authenticated runtime, security/privacy testing, legal review and deployment/restore evidence are complete.
