# Database Schema Diagram

## New Normalized Schema

```
┌─────────────────────────────────────────────────────────────────┐
│                         ADMIN COLLECTION                         │
├─────────────────────────────────────────────────────────────────┤
│ _id: ObjectId                                                    │
│ name: String                                                     │
│ email: String (unique)                                           │
│ password: String (hashed)                                        │
│ tenantId: String (unique)                                        │
│ createdAt: Date                                                  │
│ updatedAt: Date                                                  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ adminId (reference)
                             │
        ┌────────────────────┴────────────────────┐
        │                                         │
        ▼                                         ▼
┌───────────────────────┐              ┌──────────────────────────┐
│  CUSTOMER COLLECTION  │              │   POLICY COLLECTION      │
├───────────────────────┤              ├──────────────────────────┤
│ _id: ObjectId         │◄─────────────│ _id: ObjectId            │
│ name: String          │ customerId   │ customerId: ObjectId ────┤
│ email: String         │ (reference)  │ adminId: ObjectId        │
│ phoneNumber: String   │              │ insuranceType: String    │
│ adminId: ObjectId ────┤              │ insuranceCompany: String │
│ createdAt: Date       │              │ policyNumber: String     │
│ updatedAt: Date       │              │ policyStartDate: Date    │
└───────────────────────┘              │ policyEndDate: Date      │
                                       │ premiumAmount: Number    │
                                       │ messages: Array          │
                                       │ createdAt: Date          │
                                       │ updatedAt: Date          │
                                       └──────────────────────────┘
```

## Relationships

### One-to-Many: Admin → Customers
- One admin can have many customers
- Each customer belongs to one admin

### One-to-Many: Customer → Policies
- One customer can have many policies
- Each policy belongs to one customer

### One-to-Many: Admin → Policies
- One admin can manage many policies
- Each policy is managed by one admin

## Example Data Flow

```
Admin: John (Agent)
│
├── Customer: Alice
│   ├── Policy 1: Health Insurance (ABC Co.) - Expires 2025-06-01
│   ├── Policy 2: Auto Insurance (XYZ Co.) - Expires 2025-03-15
│   └── Policy 3: Life Insurance (ABC Co.) - Expires 2026-01-01
│
├── Customer: Bob
│   ├── Policy 1: Health Insurance (DEF Co.) - Expires 2025-08-20
│   └── Policy 2: Home Insurance (GHI Co.) - Expires 2025-12-31
│
└── Customer: Carol
    └── Policy 1: Auto Insurance (XYZ Co.) - Expires 2025-04-10
```

## Query Examples

### Get all customers for an admin
```javascript
Customer.find({ adminId: admin._id })
```

### Get all policies for a customer
```javascript
Policy.find({ customerId: customer._id })
```

### Get all policies managed by an admin
```javascript
Policy.find({ adminId: admin._id }).populate('customerId')
```

### Get customer with all their policies
```javascript
const customer = await Customer.findById(customerId);
const policies = await Policy.find({ customerId });
```

### Find expiring policies
```javascript
Policy.find({
  adminId: admin._id,
  policyEndDate: { $lte: fourteenDaysFromNow }
}).populate('customerId')
```

## Indexes

### Customer Collection
- `{ email: 1, adminId: 1 }` - Unique compound index
- Ensures one customer per email per admin

### Policy Collection
- `{ customerId: 1, adminId: 1 }` - Faster queries
- `{ policyEndDate: 1 }` - For expiry notifications
- `{ policyNumber: 1 }` - Unique, for lookups

## Data Integrity

✅ **Referential Integrity**: Policies reference valid customers
✅ **Unique Constraints**: No duplicate emails per admin, no duplicate policy numbers
✅ **Cascading**: Deleting customer requires deleting policies first
✅ **Validation**: All required fields enforced at schema level

## Migration Path

```
OLD SCHEMA                    NEW SCHEMA
───────────                   ──────────

Admin                         Admin
└── policies[]                (unchanged)
    ├── name          ──┐
    ├── email         ──┼──►  Customer
    ├── phoneNumber   ──┘     ├── name
    ├── insuranceType ──┐     ├── email
    ├── company       ──┼──►  └── phoneNumber
    ├── policyNumber  ──┤
    ├── startDate     ──┼──►  Policy
    ├── endDate       ──┤     ├── customerId (ref)
    ├── premium       ──┤     ├── insuranceType
    └── messages[]    ──┘     ├── insuranceCompany
                              ├── policyNumber
                              ├── policyStartDate
                              ├── policyEndDate
                              ├── premiumAmount
                              └── messages[]
```

## Benefits Visualization

### Before (Embedded)
```
Admin Document Size: ~50KB per admin
├── Basic info: 1KB
└── 100 policies × 500 bytes = 50KB

Problems:
❌ Document size limit (16MB)
❌ Duplicate customer data
❌ Slow queries on large arrays
❌ Can't have multiple policies per customer
```

### After (Normalized)
```
Admin Document: ~1KB
Customer Documents: 100 × 200 bytes = 20KB
Policy Documents: 100 × 400 bytes = 40KB
Total: ~61KB (but distributed and indexed)

Benefits:
✅ No document size limit
✅ No duplicate data
✅ Fast indexed queries
✅ Multiple policies per customer
✅ Better scalability
```
