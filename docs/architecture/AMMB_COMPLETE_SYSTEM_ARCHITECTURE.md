# AMMB — Complete System Architecture Diagram

**Status:** Master target architecture and scope baseline  
**Repository:** `AMMBureau/ammbureau`  
**Last architecture capture:** 2026-12-10  
**Important:** This document describes the intended complete architecture. It does not certify that every module is implemented, tested, deployed, or production-ready. Implementation status must be recorded separately with verifiable evidence.

## 1. Whole AMMB ecosystem

```mermaid
flowchart TB
    AMMB["AMMB — Africa Muslim Marriage Bureau"]
    USERS["People and External Access"]
    USERS --> PUBLIC
    USERS --> MEMBER
    USERS --> STAFF

    subgraph PUBLIC["PUBLIC EXPERIENCE"]
      WEB["Public Website"]
      LAND["Landing Pages"]
      ABOUT["About AMMB"]
      PLANS["Membership Plans"]
      FAQ["FAQs and Help"]
      EVENTS["Events and Seminars"]
      CONTACT["Contact and Support"]
      WEB --> LAND
      WEB --> ABOUT
      WEB --> PLANS
      WEB --> FAQ
      WEB --> EVENTS
      WEB --> CONTACT
    end

    subgraph MEMBER["MEMBER EXPERIENCE"]
      REG["Registration and Onboarding"]
      VERIFY["Identity, Email and Phone Verification"]
      PROFILE["Member Profile"]
      PREF["Marriage Preferences"]
      PHOTO["Photos and Media"]
      DOCS["Documents and Verification"]
      DISC["Discovery and Search"]
      MATCH["Compatibility and Matching"]
      SHORT["Shortlists and Favourites"]
      INTRO["Introductions and Requests"]
      CHAT["Private Messaging"]
      CALL["Voice and Video (where enabled)"]
      MEET["Meeting and Chaperone Coordination"]
      FEEDBACK["Match Feedback"]
      REPORT["Block and Report"]
      REG --> VERIFY --> PROFILE
      PROFILE --> PREF
      PROFILE --> PHOTO
      PROFILE --> DOCS
      PROFILE --> DISC --> MATCH
      MATCH --> SHORT
      MATCH --> INTRO --> CHAT
      CHAT --> CALL
      CHAT --> MEET
      MEET --> FEEDBACK
      CHAT --> REPORT
    end

    subgraph STAFF["STAFF AND GOVERNANCE EXPERIENCE"]
      MAC["MAC — Master Administration Console"]
      SA["Super Admin"]
      TA["Tenant Admin"]
      CH["Chapter Admin"]
      MOD["Moderators"]
      MATCHMAKER["Matchmakers"]
      SUPPORT["Support Staff"]
      REVIEW["Independent Reviewers"]
      MAC --> SA
      SA --> TA
      TA --> CH
      CH --> MOD
      CH --> MATCHMAKER
      TA --> SUPPORT
      MOD --> REVIEW
    end

    subgraph CORE["CORE BUSINESS SERVICES"]
      TENANT["Tenant and Organisation Management"]
      CHAPTER["Chapter and Geographic Management"]
      MEMBER_SVC["Member Management"]
      MATCH_SVC["Matchmaking Engine"]
      RULES["Compatibility Rules and Preferences"]
      WORKFLOW["Introduction and Case Workflows"]
      SUB["Subscriptions and Membership"]
      PAY["Payment and Billing"]
      NOTIFY["Notification Orchestration"]
      CONTENT["Content and CMS"]
      EVENT_SVC["Events Management"]
      REPORTING["Analytics and Reporting"]
      TENANT --> CHAPTER
      CHAPTER --> MEMBER_SVC
      MEMBER_SVC --> MATCH_SVC
      RULES --> MATCH_SVC
      MATCH_SVC --> WORKFLOW
      SUB --> PAY
      WORKFLOW --> NOTIFY
    end

    subgraph TRUST["TRUST, SAFETY AND COMPLIANCE"]
      AUTH["Authentication and Sessions"]
      MFA["MFA, Passkeys and Step-up Authentication"]
      RBAC["Role and Permission Enforcement"]
      ISOLATION["Tenant and Chapter Isolation"]
      MODQ["Moderation Cases and Queues"]
      EVIDENCE["Secure Evidence Storage"]
      SCAN["Malware Scanning and Quarantine"]
      APPEAL["Appeals and Independent Review"]
      AUDIT["Tamper-evident Audit Records"]
      PRIV["Privacy and Consent Management"]
      ERASE["Data Export, Erasure and Retention"]
      BACKUP["Backup Deletion Propagation"]
      AUTH --> MFA --> RBAC
      RBAC --> ISOLATION
      MODQ --> EVIDENCE --> SCAN
      MODQ --> APPEAL
      MODQ --> AUDIT
      PRIV --> ERASE --> BACKUP
    end

    subgraph PLATFORM["PLATFORM AND SHARED SERVICES"]
      API["API Gateway"]
      JOBS["Background Jobs and Workers"]
      SEARCH["Search and Indexing"]
      FILES["File and Media Service"]
      EMAIL["Email Provider"]
      SMS["SMS Provider"]
      PUSH["Push Notifications"]
      VIDEO["Video Provider"]
      PAYPROV["Payment Providers"]
      MAPS["Geographic Services"]
      OBS["Logs, Metrics and Monitoring"]
      CACHE["Cache and Rate Limiting"]
      QUEUE["Message Queue and Outbox"]
    end

    subgraph DATA["DATA AND STORAGE"]
      DB["Tenant-aware Application Database"]
      REDIS["Cache and Session Store"]
      OBJECT["Private Object Storage"]
      AUDITDB["Audit and Evidence Records"]
      SEARCHDB["Search Index"]
      BACKUPDB["Encrypted Backups"]
      DEMO["Synthetic Demo Data Store"]
    end

    subgraph OPERATIONS["OPERATIONS AND DELIVERY"]
      GIT["GitHub Source Control"]
      CI["CI and Automated Tests"]
      BUILD["Build and Dependency Validation"]
      DEPLOY["Deployment Pipeline"]
      TLS["TLS and Security Configuration"]
      RESTORE["Backup Restore Testing"]
      RELEASE["Release Approval and Rollback"]
      GIT --> CI --> BUILD --> DEPLOY
      TLS --> DEPLOY
      DEPLOY --> RELEASE
      BACKUPDB --> RESTORE
    end

    AMMB --> PUBLIC
    AMMB --> MEMBER
    AMMB --> STAFF
    MEMBER --> CORE
    STAFF --> CORE
    CORE --> API
    TRUST --> API
    API --> PLATFORM
    PLATFORM --> DATA
    CORE --> TRUST
    JOBS --> QUEUE
    QUEUE --> JOBS
    FILES --> OBJECT
    SEARCH --> SEARCHDB
    CACHE --> REDIS
    API --> DB
    AUDIT --> AUDITDB
    DEMO --> DB
    NOTIFY --> EMAIL
    NOTIFY --> SMS
    NOTIFY --> PUSH
    CALL --> VIDEO
    PAY --> PAYPROV
    CHAPTER --> MAPS
    PLATFORM --> OBS
    OPERATIONS --> GIT
```

## 2. Multi-tenant organisation structure

Each bureau or organisation operates independently while using the shared AMMB platform.

```mermaid
flowchart TB
    ROOT["AMMB Platform"]
    ROOT --> MAC["MAC — Master Administration Console"]
    MAC --> T1["Tenant A — Organisation"]
    MAC --> T2["Tenant B — Organisation"]
    MAC --> T3["Tenant C — Organisation"]
    MAC --> TN["Additional Tenants"]

    T1 --> A1["Tenant Admin"]
    T1 --> C1["Chapters / Branches"]
    C1 --> C1A["Chapter Admin"]
    C1 --> C1M["Matchmakers"]
    C1 --> C1R["Moderators"]
    C1 --> C1U["Members"]

    T2 --> A2["Tenant Admin"]
    T2 --> C2["Chapters / Branches"]
    C2 --> C2U["Members"]

    T3 --> A3["Tenant Admin"]
    T3 --> C3["Chapters / Branches"]
    C3 --> C3U["Members"]

    T1 -.-> ISO["Strict tenant data isolation"]
    T2 -.-> ISO
    T3 -.-> ISO
    ISO --> POL["Tenant-scoped permissions and policies"]
    POL --> AUD["Auditing and access controls"]
```

**Required hierarchy:** AMMB platform → tenant → chapter/branch → staff and members.

Tenant administrators must not access another tenant's private members, documents, cases, messages, or records. Chapter permissions must also be scoped correctly. Tenant identity must be enforced server-side on every relevant read, write, background job, search, file operation, export, and administrative action.

## 3. Complete member journey

```mermaid
flowchart TD
    A["Visit AMMB"] --> B["Register"]
    B --> C["Verify contact details"]
    C --> D["Accept terms, privacy and consent"]
    D --> E["Complete marriage profile"]
    E --> F["Set preferences and requirements"]
    F --> G["Identity and profile review"]
    G --> H{"Approved?"}
    H -->|No| I["Request corrections or review"]
    I --> G
    H -->|Yes| J["Activate membership"]
    J --> K["Discover eligible profiles"]
    K --> L["Compatibility assessment"]
    L --> M["Shortlist or request introduction"]
    M --> N{"Request accepted?"}
    N -->|No| O["Decline or continue discovery"]
    N -->|Yes| P["Controlled introduction"]
    P --> Q["Private communication"]
    Q --> R["Meeting coordination"]
    R --> S["Feedback and follow-up"]
    S --> T{"Marriage outcome?"}
    T -->|Not yet| K
    T -->|Successful| U["Close or update membership journey"]
```

## 4. Administration, moderation and safety

```mermaid
flowchart TB
    MAC["MAC"]
    MAC --> TEN["Tenant Administration"]
    MAC --> DEMO["Demo Data Controls"]
    MAC --> SECURITY["Global Security Controls"]
    MAC --> AUDIT["Platform Audit Oversight"]

    DEMO --> ON["Enable Demo Data"]
    DEMO --> OFF["Disable Demo Data"]
    DEMO --> HIDE["Hide Demo Data"]
    DEMO --> REMOVE["Remove Demo Data"]
    REMOVE --> CLEAN["Verified Cleanup and Evidence"]

    TEN --> STAFF["Staff and Role Management"]
    TEN --> MEMBERS["Member Management"]
    TEN --> MOD["Moderation Management"]

    MOD --> CASE["Create Moderation Case"]
    CASE --> ASSIGN["Assign Moderator"]
    ASSIGN --> PRIORITY["Priority and SLA"]
    PRIORITY --> INVEST["Investigation"]
    INVEST --> EVID["Evidence Collection"]
    EVID --> SCAN["Malware Scan and Quarantine"]
    SCAN --> DECIDE["Enforcement Decision"]
    DECIDE --> APPEAL["Appeal Process"]
    APPEAL --> REVIEW["Independent Review"]
    REVIEW --> FINAL["Final Decision"]
    FINAL --> LOG["Audit Trail"]

    SECURITY --> MFA["MFA and Passkeys"]
    SECURITY --> STEP["Step-up Authentication"]
    SECURITY --> ACCESS["Access and Tenant Boundaries"]
    SECURITY --> RATE["Rate Limiting and Abuse Prevention"]
```

Demo data must be synthetic and clearly distinguishable from real members. MAC must control activation, visibility, disablement, and removal, with verified cleanup and an auditable record. Demo-data operations must never delete or alter real member data.

## 5. Data, integrations and infrastructure

```mermaid
flowchart LR
    CLIENT["Web and Mobile Clients"] --> EDGE["Secure Edge / TLS"]
    EDGE --> API["API and Authentication"]
    API --> APP["Business Services"]

    APP --> DB[("Application Database")]
    APP --> CACHE[("Cache and Sessions")]
    APP --> SEARCH[("Search Index")]
    APP --> STORAGE[("Private File Storage")]
    APP --> QUEUE[("Jobs / Queue / Outbox")]

    QUEUE --> WORKER["Background Workers"]
    WORKER --> EMAIL["Email"]
    WORKER --> SMS["SMS"]
    WORKER --> PUSH["Push"]
    WORKER --> PAY["Payment Providers"]
    WORKER --> SCAN["Malware Scanning"]

    DB --> BACKUP[("Encrypted Backups")]
    STORAGE --> BACKUP
    APP --> AUDIT[("Audit Records")]
    APP --> LOG["Monitoring and Logs"]

    GITHUB["GitHub Repository"] --> CI["CI Pipeline"]
    CI --> TEST["Unit, Integration, Security and E2E Tests"]
    TEST --> BUILD["Production Build"]
    BUILD --> DEPLOY["Deployment"]
    DEPLOY --> EDGE
    BACKUP --> RESTORE["Restore and Recovery Tests"]
```

## 6. Architecture module register

This is the architecture-level module inventory. It is not a verified implementation count.

| Area | Modules included |
|---|---|
| Public platform | Website, landing pages, CMS, FAQs, contact, events |
| Member accounts | Registration, login, verification, profiles, preferences, consent |
| Matchmaking | Discovery, search, compatibility, shortlists, introductions, feedback |
| Communication | Messaging, notifications, voice/video, meeting coordination |
| Organisation | Multi-tenancy, chapters, geographic scope, staff management |
| Administration | MAC, super admin, tenant admin, chapter admin, reporting |
| Membership | Plans, subscriptions, renewals, billing, payment integration |
| Trust and safety | Moderation, reports, blocking, evidence, scanning, appeals |
| Security | MFA, passkeys, step-up, RBAC, isolation, rate limits, CSP |
| Privacy | Data inventory, consent, export, erasure, retention, backup propagation |
| Data | Database, search, cache, file storage, audit records, backups |
| Operations | CI/CD, tests, deployment, monitoring, recovery, rollback |
| Demo environment | Synthetic data, MAC controls, cleanup and verification |

## 7. Cross-cutting requirements

1. **Tenant isolation:** Every tenant-owned record and operation must be scoped and authorized server-side. Cross-tenant negative tests are mandatory.
2. **Authorization:** Enforce least privilege, role and resource policies, chapter scope, and explicit deny-by-default behavior.
3. **Authentication:** Secure sessions, privileged MFA/passkeys, recovery controls, and step-up verification for sensitive actions.
4. **Audit integrity:** Record security-sensitive and administrative actions; failed audit persistence must not silently disappear. Mutation and audit intent must be reliably coupled.
5. **Moderation:** Case assignment, priorities, escalation, SLA tracking, evidence custody, malware scanning, quarantine, enforcement, appeals, and independent review.
6. **Privacy lifecycle:** Data inventory, consent, export, retention, erasure execution, backup propagation, and verifiable deletion receipts.
7. **Files:** Private storage, scoped authorization, safe upload validation, malware scanning, quarantine, integrity checking, and controlled access.
8. **Resilience:** Durable queues/outbox, idempotent workers, retries, dead-letter handling, monitoring, backups, and tested restoration.
9. **Abuse prevention:** Rate limits, anti-enumeration protections, session controls, CSRF protections where applicable, secure headers/CSP, and alerting.
10. **Delivery:** Reproducible dependency installation, lockfile, clean builds, unit/integration/security/E2E tests, staged deployment, rollback, and release evidence.
11. **Demo-data safety:** Synthetic-only records, clear demo labels, MAC-controlled lifecycle, tenant-aware fixtures, and verified cleanup.
12. **Accessibility and usability:** Responsive interfaces, accessible forms and navigation, localization readiness, and clear user-facing consent and safety controls.

## 8. Implementation evidence and recovery status

The architecture is the target scope baseline. The following is the last verified repository recovery baseline captured on 2026-12-10:

- Canonical repository: https://github.com/AMMBureau/ammbureau
- Last verified main commit before this architecture document: `506e6a1c33534052f9296a1c906d5ae30a4c2fe9` (Round138).
- Round138 recovery governance workflow run #297 completed successfully.
- The last inspected canonical `main` tree did not contain integrated application source under the expected application roots (`src/`, `server/`, `client/`, `api/`, `apps/`, or `packages/`). It contained recovery documentation and evidence artifacts.
- The Round23 candidate archive passed its own archive, manifest, and patch hash checks, but that does not establish the missing subsequent source lineage or authorize importing the candidate as the current application.
- Required later patch payloads and parent archives remained missing from the inspected locations; source-lineage replay therefore remained incomplete.
- Dependency installation, production build, live API, browser E2E, MongoDB runtime, tenant-boundary runtime tests, and full production security/privacy acceptance were not established by that recovery check.
- Previous audit baseline: 0/97 production requirements certified. This number must be refreshed through an explicit evidence-based audit; it is not a current implementation count.
- Last inspected main branch protection state was disabled. Do not describe branch protection as configured until a fresh read verifies it.

**Release gate:** Production remains NO-GO until the complete authoritative source lineage is recovered or otherwise reconciled safely, application source is integrated, clean builds and runtime tests pass, security/privacy acceptance is evidenced, and release controls are verified.

## 9. Required delivery sequence

1. Preserve and inventory every source archive, patch, manifest, checksum, branch, PR, and commit.
2. Reconstruct a complete parent-to-child source lineage; verify every patch against its declared parent and hashes.
3. Reconcile candidate source versions and security improvements without overlaying divergent snapshots.
4. Restore dependency installation and lockfile reproducibility.
5. Integrate the verified application source through a reviewable branch/PR.
6. Run unit, integration, build, API, browser E2E, security, tenant-isolation, moderation, privacy, and recovery tests.
7. Complete MAC demo-data lifecycle and prove cleanup does not touch real data.
8. Configure and verify branch protections, required checks, deployment controls, monitoring, backup, and restore.
9. Update the module register with **built / partial / not built / blocked / verified** statuses backed by paths, tests, and run evidence.
10. Keep production NO-GO until every mandatory release gate is met.

---
This document is the master architecture and scope reference. It must be reconciled with actual code and test evidence; diagrams and plans must never be reported as implemented functionality.
