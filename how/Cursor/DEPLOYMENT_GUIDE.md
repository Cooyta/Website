---

# Supabase Edge Function Deployment and Scheduling (Analytics & Monitoring)

This project includes an Edge Function to regularly update analytics statistics in your Supabase database. Follow these steps to deploy and schedule it:

## 1. Deploy the Edge Function

1.  Open your terminal in the root of your project.
2.  Run the following command to deploy the Edge Function:
    ```bash
    npx supabase functions deploy update-stats --no-verify-jwt
    ```
    *The `--no-verify-jwt` flag is used because this function will be called directly by Supabase's scheduler, not by an authenticated user. You should only use this if you are certain about the security implications.*
3.  Ensure the deployment is successful.

## 2. Configure Edge Function Environment Variables

Your Edge Function needs access to the Supabase Service Role Key to bypass Row Level Security and update statistics.

1.  Go to your Supabase project dashboard.
2.  Navigate to `Project Settings` > `Edge Functions`.
3.  Select your `update-stats` function.
4.  Add a new environment variable:
    *   **Name:** `SUPABASE_SERVICE_ROLE_KEY`
    *   **Value:** Your Supabase Service Role Key (find this under `Project Settings` > `API` > `Project API keys` > `service_role` `secret`).

## 3. Schedule the Edge Function

1.  Go to your Supabase project dashboard.
2.  Navigate to `Database` > `Schedulers`.
3.  Click "New Job".
4.  Configure the job as follows:
    *   **Name:** `Daily Stats Update` (or any descriptive name)
    *   **Function:** Select `update-stats` from the dropdown.
    *   **Schedule:** Set this to `@daily` (to run once a day) or choose a custom `cron` expression (e.g., `0 0 * * *` for midnight UTC).
    *   **Timeout:** (Optional) Adjust as needed, e.g., `60s`.
5.  Click "Create Job".

Your analytics statistics will now be automatically updated daily!