# Reservation email setup

Reservations are saved in Supabase, then the `send-reservation-email` Edge Function sends an admin email with:

- Name
- Phone number
- Table
- Date
- Time

## Required Supabase secrets

Set these secrets in Supabase before deploying the function:

```bash
supabase secrets set RESEND_API_KEY=your_resend_api_key
supabase secrets set RESERVATION_TO_EMAIL=admin@example.com
supabase secrets set RESERVATION_FROM_EMAIL="Pimm Cafe <reservations@yourdomain.com>"
```

`RESERVATION_TO_EMAIL` is the admin email that receives every reservation.

## Deploy function

```bash
supabase functions deploy send-reservation-email
```

If the function is not configured yet, the website still opens the visitor's email app with the reservation details as a fallback.
