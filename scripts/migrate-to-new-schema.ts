/**
 * Migration Script: Old Schema to New Schema
 * 
 * This script migrates data from the old embedded schema (policies inside admin)
 * to the new normalized schema (separate Customer and Policy collections)
 * 
 * Run with: npx ts-node scripts/migrate-to-new-schema.ts
 */

import mongoose from "mongoose";
import dotenv from "dotenv";
import Admin from "../models/admin.model";
import Customer from "../models/customer.model";
import Policy from "../models/policy.model";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "";

async function migrate() {
  try {
    console.log("🔄 Starting migration...");
    
    // Connect to database
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Get all admins with their embedded policies
    const admins = await Admin.find({});
    console.log(`📊 Found ${admins.length} admin(s) to migrate`);

    let totalCustomersCreated = 0;
    let totalPoliciesMigrated = 0;

    for (const admin of admins) {
      console.log(`\n👤 Processing admin: ${admin.name} (${admin.email})`);
      
      if (!admin.policies || admin.policies.length === 0) {
        console.log("   ⚠️  No policies to migrate for this admin");
        continue;
      }

      console.log(`   📋 Found ${admin.policies.length} policies`);

      // Group policies by customer email
      const customerMap = new Map<string, any[]>();
      
      for (const policy of admin.policies) {
        const email = policy.email.toLowerCase();
        if (!customerMap.has(email)) {
          customerMap.set(email, []);
        }
        customerMap.get(email)!.push(policy);
      }

      console.log(`   👥 Found ${customerMap.size} unique customers`);

      // Create customers and migrate their policies
      for (const [email, policies] of customerMap.entries()) {
        const firstPolicy = policies[0];
        
        // Check if customer already exists
        let customer = await Customer.findOne({
          email,
          adminId: admin._id,
        });

        if (!customer) {
          // Create new customer
          customer = new Customer({
            name: firstPolicy.name,
            email: firstPolicy.email,
            phoneNumber: firstPolicy.phoneNumber,
            adminId: admin._id,
          });
          await customer.save();
          totalCustomersCreated++;
          console.log(`   ✅ Created customer: ${customer.name} (${customer.email})`);
        } else {
          console.log(`   ℹ️  Customer already exists: ${customer.name}`);
        }

        // Migrate all policies for this customer
        for (const oldPolicy of policies) {
          // Check if policy already migrated
          const existingPolicy = await Policy.findOne({
            policyNumber: oldPolicy.policyNumber,
          });

          if (existingPolicy) {
            console.log(`      ⚠️  Policy ${oldPolicy.policyNumber} already migrated, skipping`);
            continue;
          }

          // Create new policy
          const newPolicy = new Policy({
            customerId: customer._id,
            adminId: admin._id,
            insuranceType: oldPolicy.insuranceType,
            insuranceCompany: oldPolicy.insuranceCompany,
            policyNumber: oldPolicy.policyNumber,
            policyStartDate: oldPolicy.policyStartDate,
            policyEndDate: oldPolicy.policyEndDate,
            premiumAmount: oldPolicy.premiumAmount,
            messages: oldPolicy.messages || [],
          });

          await newPolicy.save();
          totalPoliciesMigrated++;
          console.log(`      ✅ Migrated policy: ${newPolicy.policyNumber}`);
        }
      }
    }

    console.log("\n" + "=".repeat(60));
    console.log("🎉 Migration completed successfully!");
    console.log(`📊 Summary:`);
    console.log(`   - Customers created: ${totalCustomersCreated}`);
    console.log(`   - Policies migrated: ${totalPoliciesMigrated}`);
    console.log("=".repeat(60));
    
    console.log("\n⚠️  IMPORTANT: The old embedded policies are still in the Admin collection.");
    console.log("   After verifying the migration, you can remove them manually or keep them as backup.");
    
  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("\n👋 Disconnected from MongoDB");
  }
}

// Run migration
migrate();
