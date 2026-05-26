# Admin dashboard setup

The admin dashboard is available at:

```text
admin.html
```

When the website is hosted, the owner can open:

```text
https://your-domain.com/admin.html
```

## 1. Create the admin login

In Supabase:

1. Go to **Authentication**.
2. Open **Users**.
3. Click **Add user**.
4. Add the email and password you want to give to the website owner.
5. Save the user.

The dashboard has no public signup form, only login.

## 2. Allow logged-in admins to delete reservations

In Supabase:

1. Go to **SQL Editor**.
2. Open a new query.
3. Paste and run the SQL from `supabase-setup.sql`.

The important policies are:

- anyone can view and create reservations
- only authenticated users can update or delete reservations

## 3. What the admin can do

After login, the admin can:

- See reservations by date
- Add a reservation manually
- Delete a reservation when a table is cancelled

Deleting a reservation immediately frees that table on the public website.
