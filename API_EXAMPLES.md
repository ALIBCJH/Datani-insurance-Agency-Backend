# API Examples - New Schema

## Authentication (Unchanged)

### Register
```bash
POST /api/admin/register
Content-Type: application/json

{
  "name": "John Agent",
  "email": "john@agency.com",
  "password": "securepass123"
}
```

### Login
```bash
POST /api/admin/login
Content-Type: application/json

{
  "email": "john@agency.com",
  "password": "securepass123"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "admin": {
    "id": "...",
    "name": "John Agent",
    "email": "john@agency.com"
  }
}
```

## Customer Management (NEW)

### Create Customer
```bash
POST /api/customers
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "phoneNumber": "+1234567890"
}

Response:
{
  "message": "Customer created successfully",
  "customer": {
    "_id": "customer_id_123",
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "phoneNumber": "+1234567890",
    "adminId": "admin_id",
    "createdAt": "2024-01-27T...",
    "updatedAt": "2024-01-27T..."
  }
}
```

### Get All Customers
```bash
GET /api/customers
Authorization: Bearer YOUR_TOKEN

Response:
[
  {
    "_id": "customer_id_123",
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "phoneNumber": "+1234567890",
    ...
  },
  ...
]
```

### Get Customer with Policies
```bash
GET /api/customers/customer_id_123
Authorization: Bearer YOUR_TOKEN

Response:
{
  "customer": {
    "_id": "customer_id_123",
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "phoneNumber": "+1234567890"
  },
  "policies": [
    {
      "_id": "policy_id_1",
      "insuranceType": "Health",
      "policyNumber": "HEALTH001",
      ...
    },
    {
      "_id": "policy_id_2",
      "insuranceType": "Auto",
      "policyNumber": "AUTO001",
      ...
    }
  ],
  "policyCount": 2
}
```

### Update Customer
```bash
PUT /api/customers/customer_id_123
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "name": "Alice Johnson-Smith",
  "phoneNumber": "+1234567899"
}
```

### Search Customers
```bash
GET /api/customers/search?q=alice
Authorization: Bearer YOUR_TOKEN

Response:
[
  {
    "_id": "customer_id_123",
    "name": "Alice Johnson",
    "email": "alice@example.com",
    ...
  }
]
```

### Delete Customer
```bash
DELETE /api/customers/customer_id_123
Authorization: Bearer YOUR_TOKEN

Response:
{
  "message": "Customer deleted successfully"
}

Note: Will fail if customer has active policies
```

## Policy Management (UPDATED)

### Add Policy - Method 1 (With Customer ID)
```bash
POST /api/policies
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "customerId": "customer_id_123",
  "insuranceType": "Health",
  "insuranceCompany": "ABC Insurance Co.",
  "policyNumber": "HEALTH001",
  "policyStartDate": "2024-01-01",
  "policyEndDate": "2025-01-01",
  "premiumAmount": 5000
}
```

### Add Policy - Method 2 (With Customer Details)
```bash
POST /api/policies
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "customerName": "Bob Smith",
  "customerEmail": "bob@example.com",
  "customerPhone": "+1987654321",
  "insuranceType": "Auto",
  "insuranceCompany": "XYZ Insurance",
  "policyNumber": "AUTO001",
  "policyStartDate": "2024-02-01",
  "policyEndDate": "2025-02-01",
  "premiumAmount": 3000
}

Note: If customer with this email exists, policy is added to them.
      Otherwise, new customer is created automatically.
```

### Get All Policies
```bash
GET /api/policies
Authorization: Bearer YOUR_TOKEN

Response:
[
  {
    "_id": "policy_id_1",
    "customerId": {
      "_id": "customer_id_123",
      "name": "Alice Johnson",
      "email": "alice@example.com",
      "phoneNumber": "+1234567890"
    },
    "insuranceType": "Health",
    "insuranceCompany": "ABC Insurance Co.",
    "policyNumber": "HEALTH001",
    "policyStartDate": "2024-01-01T00:00:00.000Z",
    "policyEndDate": "2025-01-01T00:00:00.000Z",
    "premiumAmount": 5000,
    "messages": [],
    "createdAt": "2024-01-27T...",
    "updatedAt": "2024-01-27T..."
  },
  ...
]
```

### Get Policies by Customer
```bash
GET /api/policies/customer/customer_id_123
Authorization: Bearer YOUR_TOKEN

Response:
[
  {
    "_id": "policy_id_1",
    "insuranceType": "Health",
    "policyNumber": "HEALTH001",
    ...
  },
  {
    "_id": "policy_id_2",
    "insuranceType": "Auto",
    "policyNumber": "AUTO001",
    ...
  }
]
```

### Get Policy by ID
```bash
GET /api/policies/policy_id_1
Authorization: Bearer YOUR_TOKEN

Response:
{
  "_id": "policy_id_1",
  "customerId": {
    "_id": "customer_id_123",
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "phoneNumber": "+1234567890"
  },
  "insuranceType": "Health",
  ...
}
```

### Update/Renew Policy
```bash
PUT /api/policies/policy_id_1
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "policyStartDate": "2025-01-01",
  "policyEndDate": "2026-01-01",
  "premiumAmount": 5500
}

Response:
{
  "message": "Policy updated successfully",
  "policy": { ... }
}
```

### Delete Policy
```bash
DELETE /api/policies/policy_id_1
Authorization: Bearer YOUR_TOKEN

Response:
{
  "message": "Policy deleted successfully"
}
```

### Search Policies
```bash
GET /api/policies/search?q=health
Authorization: Bearer YOUR_TOKEN

Response:
[
  {
    "_id": "policy_id_1",
    "customerId": { ... },
    "insuranceType": "Health",
    "policyNumber": "HEALTH001",
    ...
  }
]

Note: Searches in policy number, insurance type, and customer name
```

### Get Expiry Notifications
```bash
GET /api/policies/notifications
Authorization: Bearer YOUR_TOKEN

Response:
{
  "count": 2,
  "notifications": [
    {
      "id": "policy_id_1",
      "title": "Policy Expiring Soon",
      "message": "The policy for Alice Johnson (Policy No: HEALTH001) will expire on Mon Jan 01 2025.",
      "holderName": "Alice Johnson",
      "dueDate": "2025-01-01T00:00:00.000Z",
      "status": "Expiring Soon",
      "dismissible": true,
      "popup": true
    },
    ...
  ]
}
```

### Send SMS Reminder
```bash
POST /api/policies/policy_id_1/send-sms
Authorization: Bearer YOUR_TOKEN

Response:
{
  "phoneNumber": "+1234567890",
  "message": "Hello Alice Johnson, please remember to renew your Health policy (Policy No: HEALTH001). It expires on Mon Jan 01 2025."
}
```

### Generate PDF Report
```bash
GET /api/policies/policy_id_1/report
Authorization: Bearer YOUR_TOKEN

Response: PDF file download
Content-Type: application/pdf
Content-Disposition: attachment; filename=Alice_Johnson_Policy_Report.pdf
```

## Complete Workflow Example

### Scenario: Add Multiple Policies for Same Customer

```bash
# Step 1: Add first policy (customer auto-created)
POST /api/policies
{
  "customerName": "Carol White",
  "customerEmail": "carol@example.com",
  "customerPhone": "+1555123456",
  "insuranceType": "Health",
  "insuranceCompany": "HealthCare Plus",
  "policyNumber": "HP2024001",
  "policyStartDate": "2024-01-01",
  "policyEndDate": "2025-01-01",
  "premiumAmount": 6000
}

# Response includes customer._id
# Save this: customer_id_xyz

# Step 2: Add second policy (same customer)
POST /api/policies
{
  "customerId": "customer_id_xyz",  # Use saved ID
  "insuranceType": "Auto",
  "insuranceCompany": "AutoSafe Insurance",
  "policyNumber": "AP2024001",
  "policyStartDate": "2024-03-01",
  "policyEndDate": "2025-03-01",
  "premiumAmount": 2500
}

# Step 3: Add third policy (using email - same customer)
POST /api/policies
{
  "customerEmail": "carol@example.com",  # Same email!
  "customerName": "Carol White",
  "customerPhone": "+1555123456",
  "insuranceType": "Life",
  "insuranceCompany": "LifeSecure",
  "policyNumber": "LP2024001",
  "policyStartDate": "2024-06-01",
  "policyEndDate": "2034-06-01",
  "premiumAmount": 15000
}

# Step 4: View all policies for this customer
GET /api/customers/customer_id_xyz

# Response shows customer with 3 policies!
{
  "customer": {
    "name": "Carol White",
    "email": "carol@example.com",
    ...
  },
  "policies": [
    { "insuranceType": "Health", ... },
    { "insuranceType": "Auto", ... },
    { "insuranceType": "Life", ... }
  ],
  "policyCount": 3
}
```

## Testing with cURL

```bash
# Set your token
TOKEN="your_jwt_token_here"

# Create customer
curl -X POST http://localhost:5000/api/customers \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phoneNumber": "+1234567890"
  }'

# Add policy
curl -X POST http://localhost:5000/api/policies \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "customerEmail": "test@example.com",
    "customerName": "Test User",
    "customerPhone": "+1234567890",
    "insuranceType": "Health",
    "insuranceCompany": "Test Insurance",
    "policyNumber": "TEST001",
    "policyStartDate": "2024-01-01",
    "policyEndDate": "2025-01-01",
    "premiumAmount": 1000
  }'

# Get all policies
curl -X GET http://localhost:5000/api/policies \
  -H "Authorization: Bearer $TOKEN"
```

## Error Responses

### 400 - Bad Request
```json
{
  "message": "Policy number already exists"
}
```

### 401 - Unauthorized
```json
{
  "message": "Not authorized, token failed"
}
```

### 404 - Not Found
```json
{
  "message": "Customer not found"
}
```

### 500 - Server Error
```json
{
  "message": "Internal server error"
}
```
