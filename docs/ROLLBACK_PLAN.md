# Rollback and recovery

Record the currently active Vercel deployment, backend hostname, exact grants/policies and verified Supabase backup before an approved cutover. Restore the preceding compatible Vercel deployment only after assessing the database contract it expects. A frontend rollback alone cannot restore the old direct enquiry submission or wildcard reads once the new grants are in force.

For a coordinated rollback, have the Supabase administrator restore the previous grants and policies from the recorded migration state and restore the previous compatible frontend in the same window. Prefer reversing grants, leaving additive tables and data in place for recovery. Do not drop product or enquiry columns, reset data, or restore an entire snapshot over newer enquiries without explicit approval and a reviewed reconciliation plan. Keep new enquiries and audit records and verify row counts and admin access after recovery.

Recovery of the actual source project remains unverified. Test rollback against a staging copy and record the restore time before approval.
