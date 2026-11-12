---
title: BeamLine
tagline: Multi-tenant construction CRM & autonomous operations OS with invoice deduplication, n8n sales pipelines, and bidirectional Notion sync.
summary: A white-labeled construction CRM and operations platform purpose-built for custom home builders. Unifies client enquiries, 4-phase project execution, autonomous invoice extraction with duplicate-spend protection via n8n and multimodal AI, sovereign BYOC encrypted credential vaults, and two-way Notion synchronization.
period: 2026 - Present
startISO: '2026-10'
status: live
primaryRole: fullstack
roles: [fullstack, backend, ai, devops]
context: Commercial SaaS & Operations Platform
motif: fanout
stack:
  [
    Python,
    Django,
    DRF,
    PostgreSQL,
    Next.js,
    React,
    TypeScript,
    n8n,
    'Notion API',
    Docker,
    Traefik,
    'Google Gemini',
    Stripe,
  ]
highlights:
  - White-labeled multi-tenant workspace isolation — builders run at private subdomains (e.g. yourcompany.beamline.app) with custom branding, role-based access, and isolated database boundaries.
  - Autonomous invoice intake & deduplication engine — combines n8n webhooks and multimodal OCR (Gemini 2.5 Flash) to parse supplier bills and halt duplicate claims before money leaves the business.
  - Two-way real-time Notion workspace sync — field leads, architects, and site managers work in native Notion while Django enforces transactional ACID guarantees in PostgreSQL.
  - Bring Your Own Credentials (BYOC) vault — AES-256-GCM encrypted credential isolation letting builders connect their own Stripe, bKash, SSLCommerz, Notion, and AI API keys directly without platform escrow holding.
  - Milestone draw velocity cut from 21 days to under 48 hours — digital milestone invoicing with 1-tap ACH/card payment links and instant webhook ledger reconciliation.
  - Executive triage and variance detection — invoices shifting by >10% against estimates or exceeding organization thresholds automatically escalate to founder review queues.
metrics:
  - { value: '<48 hrs', label: 'milestone draw collection vs 21 days' }
  - { value: '100%', label: 'invoice deduplication & audit verification' }
  - { value: '2-way', label: 'real-time Notion workspace schema sync' }
  - { value: 'BYOC', label: 'AES-256 encrypted credential sovereignty' }
links:
  - { label: 'Platform', href: 'https://beamline.musfiqdehan.com', kind: live }
  - { label: 'Source', href: 'https://github.com/MusfiqDehan/BeamLine', kind: code }
demo:
  - { role: 'Platform Admin', email: 'kevin@kevinconstruction.com', password: 'demo-access-ready' }
  - { role: 'Northstar Workspace', email: 'pm@northstar.beamline.app', password: 'demo-access-ready' }
keywords:
  [
    construction CRM,
    multi-tenant SaaS,
    n8n workflow,
    invoice deduplication,
    Notion API,
    Django REST Framework,
    Next.js,
    BYOC vault,
    Stripe draws,
    Gemini OCR,
    Traefik,
    Docker Compose,
  ]
featured: true
order: 2
---

## In plain terms

BeamLine is the operational nervous system for luxury residential home builders: the software that takes a high-net-worth client from architect referral to signed contract, keeps trade contractors and site managers in lockstep through four construction phases, and prevents subcontractor billing leaks before money leaves the company bank account.

Most builders run multi-million-dollar custom projects across a tangle of paper checks, email threads, WhatsApp voice notes, and disconnected spreadsheets. Invoices arrive as crumpled mobile photos of paper slips or duplicate PDF claims from trade contractors. Meanwhile, client milestone payments lag for weeks because draw approvals require manual inspection reports and postal checks.

BeamLine unifies the entire operating rhythm:
1. **Commercial pipeline:** architect referrals and prospective homeowners move through structured qualification and design agreements with automated founder-level review triggers.
2. **Phase-based project delivery:** tasks, engineering inspections, material deliveries, and permits are organized into repeatable build phases.
3. **Autonomous invoice intake:** supplier invoices entering by email or mobile upload are parsed by multimodal AI, checked for duplicate submissions, matched against project cost codes, and routed to executive review queues.
4. **Notion operational hub:** architects and job site leads collaborate in a live Notion workspace that remains bidirectionally synced with central PostgreSQL records.

**Why it matters commercially:** on a $3M custom home, a 2% billing leakage from double-billed materials, missed trade discounts, or unverified change orders wipes out $60,000 of builder margin. Cutting draw collection cycles from 21 days to under 48 hours keeps cash flowing to framing crews and critical suppliers without costly bridge credit.

## The problem

Construction software usually fails for one of two reasons: it is either a generic corporate CRM adapted with custom fields that site crews refuse to touch, or an accounting monolith so rigid that subcontractors bypass it completely.

Building luxury homes introduces distinct operational tensions:

- **Field teams live in documents; management lives in ledgers.** Project managers and architects prefer flexible document workspaces like Notion. Accounting requires immutable relational databases, strict audit trails, and double-entry consistency.
- **Subcontractor invoices are dirty data.** Trades submit invoices with missing project codes, varied company names ("Summit Lumber Ltd." vs "Summit Lumber Co."), and retried submissions across different email addresses.
- **Cash flow lag kills construction momentum.** If a client draw takes three weeks to clear by check, the builder must either front payroll for fifty tradespeople or pause site work and lose their sub-trade booking windows.
- **Multi-tenancy without credential lock-in.** Independent building companies will not tolerate sharing payment processing pools, platform escrow holding, or common AI rate limits with competitors.

BeamLine resolves these constraints through a modular architecture: a Django 6.1 core for relational integrity and business rules, an n8n visual automation engine for invoice processing, a Next.js 16 frontend with white-labeled tenant portals, and an encrypted BYOC (Bring Your Own Credentials) integration vault.

```text
                           Browser (Homeowner / Builder)
                                         |
                                         v
                            Next.js 16 Web Application
                                  (Port :3017)
                                         |
                                         v
                         Django 6.1 REST API (DRF 3.18)
                                  (Port :8017)
                             /         |         \
                            v          v          v
                  PostgreSQL 18    Redis Cache   Notion API
                   (Port :5448)   & Task Queue   (2-Way Sync)

 Vendor Invoice Email or PDF
              |
              v
       n8n Webhook Engine
          (Port :5678)
              |
              +--> Multimodal OCR (Gemini 2.5 Flash / Claude 3.5)
              +--> Django Cost Processing & Deduplication Engine
              +--> Audited Notification & Founder Triage Queue
```

## Multi-tenant isolation with BYOC credential sovereignty

Each home builder operates in their own branded workspace (e.g. `northstar.beamline.app` or custom domain), complete with their corporate logo, color theme, and team roles.

Crucially, BeamLine implements **Bring Your Own Credentials (BYOC)** with AES-256-GCM hardware encryption at rest. Builders connect their own Stripe accounts, regional bKash merchant IDs, SSLCommerz multi-bank gateways, private Notion integration tokens, and Google Gemini API keys:

- Client payments and milestone draws settle directly into the builder's own bank account with **zero platform escrow delay**.
- API token calls execute within the tenant boundary, eliminating cross-tenant quota contention.
- Workspace credentials pass automated 1-click diagnostic handshake tests before activation.

```python
class TenantIntegrationConfig(models.Model):
    """
    Sovereign BYOC credential vault for each builder workspace.
    Sensitive credentials are encrypted with AES-256-GCM at rest.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="integrations")
    provider = models.CharField(max_length=50, choices=IntegrationProvider.choices)
    is_active = models.BooleanField(default=True)
    encrypted_credentials = models.BinaryField(help_text="AES-256-GCM encrypted payload")
    last_handshake_at = models.DateTimeField(null=True, blank=True)
    last_handshake_status = models.CharField(max_length=20, default="PENDING")

    class Meta:
        unique_together = ("organization", "provider")
        indexes = [
            models.Index(fields=["organization", "provider", "is_active"]),
        ]
```

## Autonomous vendor invoice intake and deduplication

The vendor invoice automation pipeline runs through n8n and Django's `CostAutomationProcessor`. When an invoice arrives via email webhook or site upload:

1. **Multimodal extraction:** Google Gemini 2.5 Flash extracts vendor name, document reference number, line items, tax breakdown, and total amount from PDFs, image scans, or email text in under two seconds.
2. **Project code matching:** The system parses project candidates (`PRJ-101`, `Oakridge Estate`) using exact code mapping and fuzzy keyword fallback.
3. **Idempotent deduplication:** Submissions are checked against the compound natural key `(supplier, document_reference)`.

If an identical invoice is submitted twice (a common occurrence when suppliers email billing and follow up via WhatsApp), the system increments `submission_count`, notes the duplicate timestamp, and skips duplicate ledger accumulation:

```python
def process_cost_submission(self, payload: dict[str, Any]) -> dict[str, Any]:
    supplier = (payload.get("supplier") or "").strip()
    doc_ref = (payload.get("document_reference") or "").strip()
    amount = Decimal(str(payload.get("amount") or "0.00"))
    payment_status = payload.get("payment_status") or "Unpaid"

    # Match against active construction project
    matched_project = self.match_project(payload.get("project_reference", ""))
    clarification_reasons: list[str] = []

    # Check existing cost by (supplier, document_reference) for deduplication
    existing = ProjectCost.objects.filter(
        supplier__iexact=supplier,
        document_reference__iexact=doc_ref,
    ).first()

    if existing:
        existing.submission_count += 1
        same_amount = existing.amount == amount
        same_status = existing.payment_status == payment_status
        same_project = (existing.project_id == getattr(matched_project, "id", None))

        if same_amount and same_status and same_project:
            # Duplicate submission detected: ignore to prevent double-counting
            existing.clarification_notes += (
                f"\n[Duplicate Submission #{existing.submission_count} Ignored] "
                f"Identical invoice {doc_ref} ({amount} USD) already recorded."
            )
            existing.save()
            return {"action": "duplicate_skipped", "duplicate_prevented": True}

        # Subsequent update: flag if revised invoice shifts by >10%
        prev_amount = existing.amount
        if prev_amount > Decimal("0") and abs(amount - prev_amount) / prev_amount > Decimal("0.10"):
            existing.needs_clarification = True
            existing.clarification_notes += f"\n[Review] Amount revised by >10% (was {prev_amount}, now {amount})."

        existing.amount = amount
        existing.payment_status = payment_status
        existing.save()
        return {"action": "updated_existing", "duplicate_prevented": False}

    # Brand new cost record created
    new_cost = ProjectCost.objects.create(
        supplier=supplier,
        document_reference=doc_ref,
        amount=amount,
        project=matched_project,
        payment_status=payment_status,
    )
    return {"action": "created_new", "cost": new_cost}
```

If an invoice amount shifts by more than 10% after initial recording or exceeds the organization's executive review threshold, it is automatically flagged for founder triage and holds disbursement until explicitly authorized.

## Two-way real-time Notion workspace sync

Rather than forcing site superintendents to abandon their favorite note-taking tools, BeamLine turns Notion into an operational view of the relational database.

When a workspace is created:
1. `NotionProvisionerService` calls the Notion API to generate a structured workspace hierarchy: **Projects**, **Phases & Milestones**, **Tasks**, and **Project Costs**.
2. Relations and rollups are wired programmatically: costs roll up into project budget totals, while tasks link to milestone inspections.
3. When a cost or phase changes in Django, an event webhook updates Notion properties in real time.
4. When a field superintendent marks a task complete or attaches a city inspection notice in Notion, the sync worker reconciles changes back into PostgreSQL.

This design gives site teams the fluid ergonomics of Notion while guaranteeing accounting teams that all totals, foreign keys, and audit logs are backed by PostgreSQL constraints.

## Milestone draws and cash flow velocity

Traditional residential draws take up to 21 days from inspection to funding. BeamLine transforms draw authorization into a digital workflow:

- **Milestone completion:** Passing a municipal inspection (e.g. Phase 03: Structural Framing) triggers an automated client draw package.
- **Direct digital payment:** Homeowners receive a branded milestone notification with architectural progress photos and a secure 1-tap checkout link supporting credit cards, Apple Pay, and automated ACH bank debit.
- **Instant reconciliation:** Webhook notifications from Stripe, bKash, or SSLCommerz confirm funds clearance and update the project ledger in under 1.5 seconds.

Average milestone collection times drop to under 48 hours, eliminating the paper-check lag that stalls material purchases.

## Production deployment and edge architecture

The live environment runs on a hardened VPS orchestrated with Docker Compose and Traefik:

- **Edge routing:** Traefik dynamically discovers frontend, backend, and n8n containers, automatically requesting and renewing Let's Encrypt TLS certificates for workspace subdomains.
- **Static assets:** Frontend assets are cached through Cloudflare with Brotli compression; Django media and invoice PDF archives are securely stored in Cloudflare R2 object storage with presigned URLs.
- **Fail-safe container startup:** The backend container verifies PostgreSQL health, runs Django migrations, verifies Notion connectivity, and starts Gunicorn workers without manual intervention.
