# Round381 — Uganda privacy, cross-border transfer and automated decision research addendum

**Date:** 21 December 2026  
**Primary research sources:** Uganda Data Protection and Privacy Act, 2019; Data Protection and Privacy Regulations, 2021; Personal Data Protection Office (PDPO) portal.  
**Status:** Engineering research; not legal advice or proof of registration/compliance.

## Verified statutory provisions

**Uganda cross-border transfer gate (verified against primary text):** Section 19 of the Data Protection and Privacy Act, 2019 requires a Uganda-based controller/processor storing or processing personal data abroad to ensure the destination has protection at least equivalent to the Act or obtain data-subject consent. Regulation 30(1) of the 2021 Regulations requires the controller/collector/processor to demonstrate the adequacy or consent route to the PDPO; Regulation 30(2) prohibits onward transfer to, or processing in, a third country without the data subject's express consent; Regulation 30(4) assigns the PDPO a Gazette notice role for adequate-country designations. A secondary legal update reports that the Gazette list has not been published; verify the current position directly with the PDPO before relying on adequacy. Primary text: https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31 and https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf. Before selecting a hosting, analytics, support, messaging or AI provider, map data categories, primary/backup/log/support locations, subprocessors, onward transfers and the lawful transfer route. A vendor region selector alone is not evidence of compliance.

**AMMB-specific Uganda privacy implications:** Section 9 treats religious/philosophical beliefs and sexual-life information as special personal data and limits processing subject to its statutory exceptions. AMMB must not assume that the marriage-bureau purpose itself grants an exception; document the correct legal basis, freely given consent where relied upon, purpose, access controls, retention and disclosure limits. Section 18 requires purpose-based retention and secure deletion/de-identification at expiry. Section 27 gives data subjects rights in relation to significant decisions based solely on automated processing, including a right to request reconsideration. Consequently, matching, eligibility, moderation and agent-assisted consequential workflows need meaningful human review, notice, contestability and auditable reasons. These are engineering implications, not a legal opinion.

**PDPO operational gate:** The PDPO portal states that organisations collecting personal data must register and obtain a certificate. Its Knowledge Center lists a notice requiring registered controllers, collectors and processors to prepare and submit annual compliance reports by 23 November 2026. AMMB must verify its actual registration status, applicable filing obligations and any submission receipt directly with the PDPO; this research does not establish that AMMB is registered or compliant. Sources: https://pdpo.go.ug/ and https://pdpo.go.ug/knowledge-center.

## AMMB engineering actions

1. Add a data-flow inventory for production, backups, observability, customer support, messaging, AI inference, embeddings, retrieval, subprocessors and disaster recovery.
2. Add provider-region and onward-transfer fields to MAC provider and deployment records; block production enablement until an approved transfer route and PDPO evidence are recorded.
3. Add a country launch pack documenting special-personal-data categories, statutory exception/legal basis, consent evidence where relied upon, purpose, retention, access, disclosure and deletion.
4. Add user-facing notice and human-review/appeal paths for significant matching, eligibility, moderation and agent-assisted decisions; do not make significant outcomes solely automated without a validated legal and product assessment.
5. Track PDPO registration certificate and annual compliance report evidence in the compliance register without storing credentials or unnecessary personal data.
6. Obtain Uganda counsel/PDPO confirmation before production launch or relying on a particular destination-country adequacy position.

## Sources

- Data Protection and Privacy Act, Chapter 97: https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31
- Data Protection and Privacy Regulations, 2021 (Regulation 30): https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf
- PDPO portal: https://pdpo.go.ug/
- PDPO Knowledge Center: https://pdpo.go.ug/knowledge-center
- Secondary transfer update (use only as a lead; confirm with PDPO): https://www.dlapiperdataprotection.com/?c=UG&t=electronic-marketing

## Acceptance boundary

No registration certificate, annual filing receipt, destination adequacy determination, consent record, transfer approval, DPIA or legal clearance is asserted here. Production remains NO-GO until independently verified and documented.
