# Bor Platform - Cleanup Guide

This document lists files that can be safely moved to `/junk` or deleted.

## SAFE TO REMOVE

### Debug Log Files
These are output from development and can be deleted:
```
dev_output.log
dev_test.log
seed_output.log
```

### Demo Folder
The `/demo` folder is an abandoned experiment with its own package.json. It doesn't affect the main project.
```
demo/
```

### Test Output
Build/test artifacts that get regenerated:
```
playwright-report/
test-results/
```

## KEEP (Do Not Delete)

### Prompts Folder
`/prompts` contains business planning documents and reference materials. Keep for documentation.

### Supabase Folder
`/supabase` contains database migrations and edge functions. NEVER delete.

### Backend Folder
`/backend` contains server-side code for future features.

### Scripts Folder
`/scripts` contains useful development utilities.

---

## How to Clean Up

Run these commands in your terminal:

```bash
# Remove debug logs (Windows PowerShell)
Remove-Item dev_output.log, dev_test.log, seed_output.log -ErrorAction SilentlyContinue

# Or create a junk folder and move demo there
New-Item -ItemType Directory -Path junk -Force
Move-Item demo junk/demo
Move-Item dev_output.log junk/ -ErrorAction SilentlyContinue
Move-Item dev_test.log junk/ -ErrorAction SilentlyContinue
Move-Item seed_output.log junk/ -ErrorAction SilentlyContinue
```

## .gitignore Recommendations

Add these to `.gitignore` if not already present:
```
# Debug logs
*.log
dev_output.log
dev_test.log
seed_output.log

# Demo folder if moved to junk
junk/

# Test output
playwright-report/
test-results/
```
