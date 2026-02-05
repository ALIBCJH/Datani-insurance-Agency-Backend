# Database Schema Migration Guide

## Overview

The database schema has been updated to support **multiple insurance policies per customer**. The old schema stored policies as embedded documents within the Admin collection. The new schema uses separate collections for better data normalization and scalability.

## Schema Changes

### Old Schema (Embedded)
```
Admin
├── name
├── email
├── password
├── tenantId
└── policies[] (embedded array)
    ├── name
    ├── email
    ├── phoneNumber
    ├── insuranceType
    ├── insuranceCompany
    ├── policyNumber
    ├── policyStartDate
    ├── policyEndDate
    ├── premiumAmount
    └── messages[]
```

### New Schema (Normalized)

```
Admin
├── name
├── email
├── password
└── tenantId

Customer
├── _id
├── name
├── email
├── phoneNumber
├── adminId (ref: Admin)
├── createdAt
└── updatedAt

Policy
├── _id
├── customerId (ref: Customer)
├── adminId (ref: Admin)
├── insuranceType
├── insuranceCompany
├── policyNumber (unique)
├── policyStartDate
├── policyEndDate
├── premiumAmount
├── messages[]
├── createdAt
└── updatedAt
```

## Benefits

1. **Multiple Policies Per Customer**: One customer can now have multiple insurance policies
2. **Better Data Integrity**: Customer information is stored once, not duplicated per policy
3. **Easier Updates**: Updating customer info updates all their policies automatically
4. **Better Queries**: Can easily find all policies for a customer or all customers with policies
5. **Scalability**: Better performance with indexed collections

## API Changes

### New Endpoints

#### Customers
- `POST /api/customers` - Create or get customer
- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer with their policies
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer (if no policies)
- `GET /api/customers/search?q=query` - Search customers

#### Policies
- `POST /api/policies` - Add policy (with customerId or customer details)
- `GET /api/policies` - Get all policies
- `GET /api/policies/:id` - Get policy by ID
- `GET /api/policies/customer/:customerId` - Get all policies for a customer
- `PUT /api/policies/:id` - Update/renew policy
- `DELETE /api/policies/:id` - Delete policy
- `GET /api/policies/search?q=query` - Search policies
- `GET /api/policies/notifications` - Get expiry notifications
- `POST /api/policies/:id/send-sms` - Send SMS reminder
- `GET /api/policies/:id/report` - Generate PDF report

### Updated Request Format

#### Adding a Policy (Option 1: With Customer ID)
```json
POST /api/policies
{
  "customerId": "customer_id_here",
  "insuranceType": "Health",
  "insuranceCompany": "ABC Insurance",
  "policyNumber": "POL123456",
  "policyStartDate": "2024-01-01",
  "policyEndDate": "2025-01-01",
  "premiumAmount": 5000
}
```

#### Adding a Policy (Option 2: With Customer Details)
```json
POST /api/policies
{
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "customerPhone": "+1234567890",
  "insuranceType": "Health",
  "insuranceCompany": "ABC Insurance",
  "policyNumber": "POL123456",
  "policyStartDate": "2024-01-01",
  "policyEndDate": "2025-01-01",
  "premiumAmount": 5000
}
```

If the customer exists (by email), the policy will be added to that customer. Otherwise, a new customer will be created.

## Migration Steps

### 1. Backup Your Database
```bash
mongodump --uri="your_mongodb_uri" --out=./backup
```

### 2. Run the Migration Script
```bash
cd Insurance-App-Backend
npx ts-node scripts/migrate-to-new-schema.ts
```

The script will:
- Connect to your database
- Find all admins with embedded policies
- Create Customer documents for unique email addresses
- Create Policy documents linked to customers
- Preserve all existing data including messages

### 3. Verify the Migration
```bash
# Check customers created
mongo your_database --eval "db.customers.count()"

# Check policies migrated
mongo your_database --eval "db.policies.count()"

# Check a sample customer with policies
mongo your_database --eval "db.customers.findOne()"
mongo your_database --eval "db.policies.find({customerId: 'customer_id'}).pretty()"
```

### 4. Update Your Frontend

The frontend needs to be updated to work with the new API endpoints. Key changes:

1. **Fetching Policies**: Use `/api/policies` instead of `/api/admin/policies`
2. **Adding Policies**: Can now provide customer details or customerId
3. **Customer Management**: New customer endpoints available
4. **Policy Responses**: Now include populated customer data

### 5. Test the New System

Test these scenarios:
- [ ] Create a new customer
- [ ] Add a policy to an existing customer
- [ ] Add multiple policies to the same customer
- [ ] Update customer information
- [ ] View all policies for a customer
- [ ] Search for customers and policies
- [ ] Generate reports
- [ ] Send SMS reminders
- [ ] View expiry notifications

### 6. Clean Up (Optional)

After verifying everything works:
```javascript
// Remove old embedded policies from Admin collection
db.admins.updateMany({}, { $unset: { policies: "" } })
```

## Rollback Plan

If you need to rollback:

1. Restore from backup:
```bash
mongorestore --uri="your_mongodb_uri" ./backup
```

2. Revert code changes:
```bash
git checkout HEAD~1
```

## Code Changes Summary

### New Files Created
- `models/customer.model.ts` - Customer model
- `models/policy.model.ts` - Policy model
- `controllers/customer.controller.ts` - Customer operations
- `controllers/policy.controller.ts` - Policy operations
- `routes/customer.routes.ts` - Customer routes
- `routes/policy.routes.ts` - Policy routes
- `scripts/migrate-to-new-schema.ts` - Migration script

### Files Modified
- `server.ts` - Added new route imports

### Files to Keep (Backward Compatibility)
- `models/admin.model.ts` - Still used for authentication
- `controllers/admin.controller.ts` - Still used for auth
- `routes/admin.routes.ts` - Still used for auth endpoints

## Example Usage

### Create a Customer and Add Multiple Policies

```javascript
// 1. Create customer (or it will be auto-created with first policy)
const customer = await fetch('/api/customers', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    phoneNumber: '+1234567890'
  })
});

// 2. Add first policy
await fetch('/api/policies', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: JSON.stringify({
    customerId: customer._id,
    insuranceType: 'Health',
    insuranceCompany: 'ABC Insurance',
    policyNumber: 'HEALTH001',
    policyStartDate: '2024-01-01',
    policyEndDate: '2025-01-01',
    premiumAmount: 5000
  })
});

// 3. Add second policy for same customer
await fetch('/api/policies', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: JSON.stringify({
    customerId: customer._id,
    insuranceType: 'Auto',
    insuranceCompany: 'XYZ Insurance',
    policyNumber: 'AUTO001',
    policyStartDate: '2024-01-01',
    policyEndDate: '2025-01-01',
    premiumAmount: 3000
  })
});

// 4. Get all policies for this customer
const policies = await fetch(`/api/policies/customer/${customer._id}`, {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

## Support

If you encounter any issues during migration:
1. Check the migration script logs
2. Verify database connection
3. Ensure all dependencies are installed
4. Check MongoDB version compatibility (requires MongoDB 4.0+)

## Notes

- The old Admin collection still exists and can be used for authentication
- Customer emails are unique per admin (one admin can't have duplicate customer emails)
- Policy numbers are globally unique
- All dates are stored as ISO 8601 format
- Indexes are created automatically for better query performance
