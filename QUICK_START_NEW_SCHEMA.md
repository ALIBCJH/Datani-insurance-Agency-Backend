# Quick Start: New Database Schema

## What Changed?

Your insurance app now supports **multiple policies per customer**! 

### Before
- One customer = One policy (embedded in admin document)
- Customer info duplicated for each policy

### After
- One customer = Multiple policies
- Customer info stored once, referenced by policies
- Better data organization and scalability

## Quick Migration (3 Steps)

### Step 1: Backup (Safety First!)
```bash
mongodump --uri="your_mongodb_uri" --out=./backup
```

### Step 2: Run Migration
```bash
cd Insurance-App-Backend
npx ts-node scripts/migrate-to-new-schema.ts
```

### Step 3: Restart Server
```bash
npm run dev
```

That's it! Your data is migrated and the new API is ready.

## New API Endpoints

### Customers
```bash
# Get all customers
GET /api/customers

# Get customer with all their policies
GET /api/customers/:id

# Search customers
GET /api/customers/search?q=john
```

### Policies
```bash
# Add policy (auto-creates customer if needed)
POST /api/policies
{
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "customerPhone": "+1234567890",
  "insuranceType": "Health",
  "insuranceCompany": "ABC Insurance",
  "policyNumber": "POL123",
  "policyStartDate": "2024-01-01",
  "policyEndDate": "2025-01-01",
  "premiumAmount": 5000
}

# Get all policies for a customer
GET /api/policies/customer/:customerId

# Everything else works the same!
GET /api/policies
GET /api/policies/:id
PUT /api/policies/:id
DELETE /api/policies/:id
GET /api/policies/notifications
POST /api/policies/:id/send-sms
GET /api/policies/:id/report
```

## Key Benefits

✅ **Multiple Policies**: One customer can have health, auto, life insurance, etc.
✅ **No Duplication**: Customer info stored once
✅ **Easy Updates**: Update customer info once, applies to all policies
✅ **Better Search**: Find customers and their policies easily
✅ **Backward Compatible**: Old auth endpoints still work

## Example: Adding Multiple Policies

```javascript
// Add first policy (customer auto-created)
POST /api/policies
{
  "customerName": "Jane Smith",
  "customerEmail": "jane@example.com",
  "customerPhone": "+1234567890",
  "insuranceType": "Health",
  "policyNumber": "HEALTH001",
  ...
}

// Add second policy (same customer by email)
POST /api/policies
{
  "customerEmail": "jane@example.com",  // Same email!
  "customerName": "Jane Smith",
  "customerPhone": "+1234567890",
  "insuranceType": "Auto",
  "policyNumber": "AUTO001",
  ...
}

// Both policies now linked to same customer!
```

## Testing

After migration, test:
1. Login (should work as before)
2. View policies (should see all migrated policies)
3. Add a new policy
4. Add another policy for the same customer (use same email)
5. View customer details to see both policies

## Need Help?

- Full details: See `SCHEMA_MIGRATION_GUIDE.md`
- Issues? Check migration script logs
- Rollback? Restore from backup: `mongorestore --uri="your_uri" ./backup`

## Frontend Updates Needed

The frontend will need minor updates to:
1. Use new API endpoints (`/api/policies` instead of `/api/admin/policies`)
2. Handle customer data in policy responses
3. Optionally add customer management UI

All existing functionality will continue to work with minimal changes!
