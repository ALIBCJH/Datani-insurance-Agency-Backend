# 🎯 Quick Reference: New Schema Implementation

## ✅ What's New

Your insurance app now supports **multiple policies per customer**!

## 🚀 Quick Start (3 Steps)

```bash
# 1. Backup
mongodump --uri="your_uri" --out=./backup

# 2. Migrate
npx ts-node scripts/migrate-to-new-schema.ts

# 3. Start
npm run dev
```

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `IMPLEMENTATION_COMPLETE.md` | ✅ Complete summary of changes |
| `QUICK_START_NEW_SCHEMA.md` | 🚀 Quick migration guide |
| `SCHEMA_MIGRATION_GUIDE.md` | 📘 Detailed migration guide |
| `SCHEMA_DIAGRAM.md` | 📊 Visual diagrams |
| `API_EXAMPLES.md` | 📝 API usage examples |

## 🔑 Key Changes

### Before
```javascript
// One customer = One policy
Admin → policies[] (embedded)
```

### After
```javascript
// One customer = Multiple policies
Admin → Customer → Policy[]
```

## 📡 New API Endpoints

### Customers
```
POST   /api/customers          Create customer
GET    /api/customers          Get all customers
GET    /api/customers/:id      Get customer + policies
PUT    /api/customers/:id      Update customer
DELETE /api/customers/:id      Delete customer
GET    /api/customers/search   Search customers
```

### Policies
```
POST   /api/policies                    Add policy
GET    /api/policies                    Get all policies
GET    /api/policies/:id                Get policy
GET    /api/policies/customer/:id       Get customer policies
PUT    /api/policies/:id                Update policy
DELETE /api/policies/:id                Delete policy
GET    /api/policies/search             Search policies
GET    /api/policies/notifications      Get expiry alerts
POST   /api/policies/:id/send-sms       Send SMS
GET    /api/policies/:id/report         Generate PDF
```

## 💡 Usage Example

```javascript
// Add first policy (customer auto-created)
POST /api/policies
{
  "customerEmail": "john@example.com",
  "customerName": "John Doe",
  "customerPhone": "+1234567890",
  "insuranceType": "Health",
  "policyNumber": "H001",
  ...
}

// Add second policy (same customer!)
POST /api/policies
{
  "customerEmail": "john@example.com",  // Same email
  "customerName": "John Doe",
  "customerPhone": "+1234567890",
  "insuranceType": "Auto",
  "policyNumber": "A001",
  ...
}

// View customer with both policies
GET /api/customers/:id
```

## 🎯 Benefits

✅ Multiple policies per customer
✅ No data duplication
✅ Easy customer management
✅ Better search & filtering
✅ Scalable architecture
✅ Backward compatible

## 📋 Files Created

### Models
- `models/customer.model.ts`
- `models/policy.model.ts`

### Controllers
- `controllers/customer.controller.ts`
- `controllers/policy.controller.ts`

### Routes
- `routes/customer.routes.ts`
- `routes/policy.routes.ts`

### Scripts
- `scripts/migrate-to-new-schema.ts`

### Documentation
- All the `.md` files in this directory

## 🔧 Files Modified
- `server.ts` (added new routes)

## ⚠️ Important Notes

1. **Migration is Safe**: Original data preserved
2. **Backward Compatible**: Auth endpoints unchanged
3. **Auto Customer Creation**: Add policy by email, customer created if needed
4. **Data Integrity**: Unique constraints and validation enforced

## 🧪 Testing

```bash
# Login
curl -X POST http://localhost:5000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"your@email.com","password":"yourpass"}'

# Get policies
curl -X GET http://localhost:5000/api/policies \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get customers
curl -X GET http://localhost:5000/api/customers \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📞 Need Help?

1. Read `IMPLEMENTATION_COMPLETE.md` for full details
2. Check `API_EXAMPLES.md` for usage examples
3. See `SCHEMA_MIGRATION_GUIDE.md` for troubleshooting

## 🎉 You're Ready!

Run the migration and start using the new schema. All your existing data will be preserved and converted automatically.

---

**Start here**: `IMPLEMENTATION_COMPLETE.md`
