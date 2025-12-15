# Junk Folder

This folder contains files that are not part of the active codebase but are kept for reference or historical purposes.

## Structure

### `/dist-build-artifact`
- **Purpose**: Build artifacts from Vite
- **Why moved**: Build outputs should not be in version control
- **Action**: Regenerate with `npm run build` when needed

### `/logs`
- **Purpose**: Development logs
- **Why moved**: Logs are runtime artifacts, not source code
- **Action**: Logs are generated during development

### `/generated-data`
- **Purpose**: Generated test data JSON files
- **Files**:
  - `generated_posts.json`
  - `generated_posts_with_reviews.json`
  - `generated_accounts.json`
  - `generated_reviews.json`
- **Why moved**: These are one-off generated files, not part of the codebase
- **Action**: Use seed scripts in `scripts/` or `src/scripts/` for database seeding

### `/one-offs`
- **Purpose**: One-off scripts and SQL fixes
- **Files**:
  - `check_posts.js` - Debug script for posts
  - `debug-supabase.js` - Supabase debugging script
  - `test_db.js` - Database testing script
  - `update_posts2.js`, `update_posts3.js` - Post update scripts
  - `generate_reviews.js` - Review generation script
  - `generateData.js` - Data generation script
  - `fix_user_signup_trigger.sql` - One-off SQL fix
  - `missing_tables_migration.sql` - One-off migration
- **Why moved**: These were used for debugging/fixing specific issues and are not part of the main codebase
- **Action**: Reference only if needed for similar issues

### `/backend-express`
- **Purpose**: Original Express backend server
- **Why moved**: Using Supabase exclusively, Express server not needed
- **Contents**:
  - `index.js` - Express server with `/api/time` route
  - `db.js` - PostgreSQL connection
  - `package.json` - Backend dependencies
- **Action**: Can be deleted if confirmed unused, or converted to Supabase Edge Functions if needed

### `/docs-duplicates`
- **Purpose**: Duplicate documentation files
- **Why moved**: Keep only canonical versions in `/how`
- **Action**: Reference only if canonical version is missing information

## Notes

- **DO NOT** import or reference files from this folder in production code
- **DO NOT** commit this folder to version control (should be in `.gitignore`)
- Files here are kept for **reference only**
- If you need functionality from these files, **reimplement** it properly in the main codebase

## Cleanup Policy

Files in this folder can be safely deleted if:
1. They are older than 6 months
2. They are no longer referenced in any documentation
3. The functionality has been properly reimplemented in the main codebase

---

**Last Updated**: 2025-01-XX

