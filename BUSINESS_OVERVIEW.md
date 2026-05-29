# CareConnect — Business Overview

CareConnect is an online marketplace connecting patients in Tunisia with independent, licensed home nurses. Patients get professional nursing care at home. Nurses get a platform to find clients and manage their work without relying on a clinic or agency.

---

## Table of Contents

1. [The Three Roles](#1-the-three-roles)
2. [Nurse Onboarding & Verification](#2-nurse-onboarding--verification)
3. [Customer Discovery (Marketplace)](#3-customer-discovery-marketplace)
4. [Requesting Care](#4-requesting-care)
5. [Negotiation via Messaging](#5-negotiation-via-messaging)
6. [Care Delivery & Request Lifecycle](#6-care-delivery--request-lifecycle)
7. [Reviews & Reputation](#7-reviews--reputation)
8. [Notifications](#8-notifications)
9. [Admin Controls](#9-admin-controls)
10. [Data Model Reference](#10-data-model-reference)
11. [Business Rules Summary](#11-business-rules-summary)

---

## 1. The Three Roles

| Role | Who they are | Primary goal |
|------|-------------|--------------|
| **Customer** | Patients or their family members | Find a nurse, book care, communicate, and review |
| **Nurse** | Independent licensed nurses | Get discovered, accept care requests, earn income |
| **Admin** | CareConnect operators | Verify nurses, manage users, resolve disputes |

Roles are set at registration and cannot be changed by the user (only an admin can change a user's role). Admins cannot self-register — they must be created directly in the database.

---

## 2. Nurse Onboarding & Verification

Nurses go through a one-time verification gate before appearing on the marketplace.

### Step 1 — Register

A nurse registers with email, password, name, and phone. A blank nurse profile is automatically created with:
- `verifyStatus = pending`
- `isActive = false`

The nurse is not visible to customers yet.

### Step 2 — Build profile

The nurse fills in their profile from the dashboard:

| Section | What they enter |
|---------|----------------|
| **Profile** | Bio, license number (e.g. `RN-TUN-20156`), years of experience, languages spoken, city of service, availability status |
| **Services** | One or more care services they offer — each with a category, title, description, pricing (fixed or negotiable range in TND), and estimated duration |
| **Service area** | A circular zone on a Leaflet map — they click to set the center and drag a slider to set the radius (1–100 km) |

### Step 3 — Submit for review

From the **Verification** page, the nurse sees a checklist:
- License number entered
- Bio filled in
- Service city set
- At least one service listed

Once ready, they click **Submit for review**. This sets `verifyStatus = pending` again and alerts the admin team.

The nurse cannot resubmit if already approved.

### Step 4 — Admin decision

An admin reviews the pending submission and either:
- **Approves** — sets `verifyStatus = approved` and `isActive = true`. The nurse immediately appears in the marketplace.
- **Rejects** — sets `verifyStatus = rejected` with an optional note explaining why. The nurse can correct their profile and resubmit.

The nurse receives a notification either way, linking them back to the Verification page.

### Verification status flow

```
(register) → pending → [admin reviews]
                           ├─ approved  (visible on marketplace)
                           └─ rejected  → nurse edits → pending → [admin reviews again]
```

---

## 3. Customer Discovery (Marketplace)

Approved, active nurses appear on the public **Marketplace** page, which any visitor can browse — no login required.

### Filters available

| Filter | Type | Options |
|--------|------|---------|
| **Search** | Free text | Matches nurse name, bio, and service specialties |
| **City** | Dropdown | 12 Tunisian cities (Tunis, Sfax, Sousse, Monastir, Bizerte, Nabeul, Gabès, Kairouan, Gafsa, Ariana, La Marsa, Hammamet) |
| **Specialty** | Category chips | 8 care categories (see below) |
| **Availability** | Toggle | All nurses vs. Available now |

### Care categories

1. Wound Care
2. Medication Management
3. Physical Therapy
4. Elderly Care
5. Post-Operative Care
6. Pediatric Care
7. Chronic Disease Management
8. Mental Health Support

### Nurse card information

Each card shows: name, city, average rating and review count, availability status (green dot = available), a 2-line bio excerpt, up to 3 service tags, starting price, and years of experience.

Results are paginated at 12 per page.

### Nurse public profile

Clicking a card opens the full nurse profile with:
- Full bio and credentials (license number is not shown publicly — it is verified by admin)
- All services with pricing and duration
- Complete reviews from past customers
- A **Request care** button (disabled if the nurse is not currently available)

---

## 4. Requesting Care

Customers submit a care request from the nurse's profile page or directly from their dashboard.

### Two request modes

| Mode | How it works |
|------|-------------|
| **Direct** | Sent to a specific nurse. A private conversation is opened immediately. The nurse receives a notification. |
| **Broadcast** | Posted openly. Any matching nurse can see and respond. (Infrastructure exists; full discovery UI is a future feature.) |

### Request form fields

| Field | Required | Description |
|-------|----------|-------------|
| Title | Yes | Short description of what care is needed |
| Description | No | Longer explanation |
| Care category | No | Links to one of the 8 categories |
| Home address | No | Selected from the customer's saved addresses |
| Desired date | No | Preferred date for the visit |
| Patient notes | No | Medical context — visible only to the assigned nurse |

### After submission

The request is created with `status = pending`. If the mode is direct, a conversation thread is created and the nurse is notified. The customer is taken to the request detail page.

---

## 5. Negotiation via Messaging

Every request has its own private conversation between the customer and nurse. This is where scope, scheduling, and pricing are agreed before care begins.

### Message types

| Type | Purpose |
|------|---------|
| **Text** | Standard back-and-forth messages |
| **Offer** | Nurse sends a structured price proposal with an amount in TND. Rendered distinctly as a price card in the chat. |
| **System** | Automated messages (e.g. request status changes) |

The nurse can send a price offer directly from the request detail page without opening the full chat. The offer amount is stored on the message and can be referenced when the agreed price is set on the request.

All messages from the other party are automatically marked as read when the conversation is opened.

---

## 6. Care Delivery & Request Lifecycle

### Status flow

```
pending ──► accepted ──► in_progress ──► completed
   │             │
   ▼             ▼
cancelled      declined
```

### Who can trigger each transition

| From | To | Who |
|------|----|----|
| `pending` | `accepted` | Nurse |
| `pending` | `declined` | Nurse or Admin |
| `pending` | `cancelled` | Customer or Admin |
| `accepted` | `in_progress` | Nurse |
| `accepted` | `declined` | Nurse |
| `accepted` | `cancelled` | Customer or Admin |
| `in_progress` | `completed` | Nurse or Admin |
| `in_progress` | `cancelled` | Admin only |

All transitions outside this table are rejected by the server. Nurses and customers can only act on their own requests — cross-party access is blocked.

### Privacy rule on address

The customer's full street address is hidden from the nurse until the request is accepted. Before acceptance, the nurse only sees the city and a note that the full address will be revealed after acceptance. This protects customer privacy during the evaluation phase.

### Agreed price

The `agreedPrice` field on the request stores the final negotiated price in TND. It is set when the customer and nurse agree during messaging, and is visible to both parties on the request detail page.

---

## 7. Reviews & Reputation

After a request is completed (or cancelled with care already delivered), the **customer leaves a review** for the nurse.

### Review fields

| Field | Description |
|-------|-------------|
| Overall rating | 1–5 stars (required) |
| Comment | Free text (optional) |
| Sub-ratings | Quality, Communication, Punctuality (1–5, stored but not yet surfaced in the UI) |

### Rules

- Only one review per request — the button disappears once submitted.
- Request must be `completed` or `cancelled` to unlock the review button.
- Reviews are public on the nurse's profile page.
- The nurse's average rating and review count are computed from all their received reviews and shown on marketplace cards and their public profile.

Nurses can also leave reviews for customers (via their request detail page), building a two-sided trust system.

---

## 8. Notifications

Key events automatically generate in-app notifications for the relevant party.

| Event | Who receives it | Message |
|-------|----------------|---------|
| New care request | Nurse | "You have a new [category] request from [customer]" |
| Request accepted | Customer | "[Nurse] has accepted your request" |
| Request declined | Customer | "[Nurse] has declined your request" |
| Request completed | Customer | "Your request has been marked completed" |
| New message | Other party | "[Sender] sent you a message" |
| Verification approved | Nurse | Links to `/nurse/verification` |
| Verification rejected | Nurse | Links to `/nurse/verification` |

Notifications appear in the notification centre accessible from the app header. The unread count badge is shown on the bell icon. Customers and nurses can mark all as read in one click or mark individual ones.

The most recent 50 notifications are returned per user.

---

## 9. Admin Controls

Admins have a dedicated dashboard with full platform visibility and management capabilities.

### Dashboard stats

| Metric | Description |
|--------|-------------|
| Total users | All registered accounts |
| Total nurses | All nurse profiles |
| Active nurses | Nurses with `isActive = true` |
| Pending verifications | Profiles awaiting admin review |
| Total requests | All care requests ever created |
| Open reports | Unresolved dispute reports |

### User management

Admins can view all users with their role, registration date, and status. They can update a user's name, phone, or role, and permanently delete a user account.

### Nurse verification queue

The Verifications page shows only nurses with `verifyStatus = pending`. For each one, the admin can:
- **Approve** — the nurse becomes visible on the marketplace immediately (`isActive` is set to `true` automatically)
- **Reject** — the nurse is notified and can edit their profile and resubmit

### Nurse roster

The Nurses page lists all nurses (filterable by verification status) with their rating, review count, city, and status.

### Reports & disputes

Any user (customer or nurse) can file a report against a user, a nurse profile, or a specific request, with a reason and optional details. Admins see all open reports and can set them to `resolved` or `dismissed`.

### Category management

Admins control the 8 care categories — they can add new ones, edit names/icons/descriptions, and deactivate categories without deleting them.

### Platform settings

Admins have a settings page for platform-level configuration (contact email, commission rate, timezone, and feature flags such as enabling broadcast requests or the review system).

---

## 10. Data Model Reference

### Core entities

| Entity | Key fields |
|--------|-----------|
| **User** | `email`, `name`, `role` (customer / nurse / admin), `phone`, `avatar` |
| **NurseProfile** | `bio`, `licenseNumber`, `yearsExperience`, `languages`, `serviceCity`, `verifyStatus`, `availStatus`, `isActive`, `workingHours` (JSON), `serviceAreaJson` (JSON) |
| **NurseService** | `title`, `categoryId`, `priceMode` (fixed / negotiable), `priceFrom`, `priceTo` (TND), `durationMin`, `isActive` |
| **ServiceCategory** | `name`, `icon` (emoji), `description`, `order` |
| **Address** | `label`, `street`, `city`, `lat`, `lng`, `isDefault` |
| **ServiceRequest** | `title`, `description`, `status`, `type`, `mode`, `desiredDate`, `agreedPrice` (TND), `patientNotes` |
| **Conversation** | Linked to one request and one nurse; `status` (open / closed), `lastMessageAt` |
| **Message** | `content`, `type` (text / offer / system), `offerAmount`, `isRead` |
| **Review** | `rating` (1–5), `comment`, `qualityRating`, `commRating`, `punctRating` |
| **Notification** | `type`, `title`, `body`, `link`, `isRead` |
| **Report** | `targetType` (user / nurse / request), `reason`, `details`, `status` (open / resolved / dismissed) |

### Relationships

```
User ──────── NurseProfile ──── NurseService
  │                │
  │           Conversation ──── Message
  │                │
  └── Address      │
  │                │
  └── ServiceRequest (as customer)
           │
           └── Conversation
           └── Review
           └── Notification (linked via deep link)
```

---

## 11. Business Rules Summary

| Rule | Detail |
|------|--------|
| Marketplace visibility | Nurse must have `verifyStatus = approved` AND `isActive = true` |
| Nurse self-registration as admin | Blocked — role must be `customer` or `nurse` at registration |
| Address privacy | Full street address hidden from nurse until request is `accepted` |
| One review per request | Enforced in both DB (unique constraint) and server logic |
| Review eligibility | Request must be `completed` or `cancelled` |
| Verification resubmission | Blocked if already `approved`; allowed from `pending` or `rejected` |
| Status transitions | Server enforces a strict allowed-transition table per role |
| Offer messages | Only nurses send offer-type messages; `offerAmount` field is stored separately |
| Default address | Setting one address as default auto-demotes all others |
| Notification cap | Last 50 notifications returned per user |
| Admin auto-activates nurse | Approving a nurse automatically sets `isActive = true` |
| Service area | Stored as GeoJSON circle `{type, center: [lat, lng], radius}` in TND metres |
| Currency | All prices in Tunisian Dinar (TND) |
| Phone numbers | Tunisian format `+216 XX XXX XXX` |
| License numbers | Format `RN-TUN-XXXXX` |
