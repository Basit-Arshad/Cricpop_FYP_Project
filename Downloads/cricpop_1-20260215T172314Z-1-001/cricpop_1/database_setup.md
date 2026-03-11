# Database Setup for Cricket Reel Generator

This document contains information about the database tables used in the application.

## Existing Tables (Already Created in Supabase)

You have already created these tables in Supabase:

### 1. User Prompts Table
```sql
create table public.user_prompts (
  id bigint generated always as identity primary key,
  user_id uuid not null
    references auth.users (id) on delete cascade,
  prompt text not null,
  created_at timestamptz default now()
);

create index idx_user_prompts_user_id
  on public.user_prompts (user_id);
```

### 2. User Favorite Texts Table
```sql
create table public.user_favorite_texts (
  id bigint generated always as identity primary key,
  user_id uuid not null
    references auth.users (id) on delete cascade,
  content text not null,
  created_at timestamptz default now(),
  -- Prevent duplicate favorites for the same text
  unique (user_id, content)
);

create index idx_fav_texts_user_id 
  on public.user_favorite_texts (user_id);
```

## Recommended Row Level Security (RLS) Policies

For security, you should enable RLS on these tables:

### For user_prompts table:
```sql
-- Enable Row Level Security
alter table public.user_prompts enable row level security;

-- Create policy to allow users to insert their own prompts
create policy "Users can insert own prompts"
  on public.user_prompts
  for insert
  with check (auth.uid() = user_id);

-- Create policy to allow users to view their own prompts
create policy "Users can view own prompts"
  on public.user_prompts
  for select
  using (auth.uid() = user_id);

-- Create policy for admins to view all prompts
create policy "Admins can view all prompts"
  on public.user_prompts
  for select
  using (
    auth.jwt() ->> 'email' in ('admin@cricpop.com', 'ncs@admin.com')
  );
```

### For user_favorite_texts table:
```sql
-- Enable Row Level Security
alter table public.user_favorite_texts enable row level security;

-- Create policy to allow users to manage their own favorites
create policy "Users can manage own favorites"
  on public.user_favorite_texts
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Create policy for admins to view all favorites
create policy "Admins can view all favorites"
  on public.user_favorite_texts
  for select
  using (
    auth.jwt() ->> 'email' in ('admin@cricpop.com', 'ncs@admin.com')
  );
```

## Setting Up Admin Users

To make a user an admin, you can either:

### Option 1: Add email to admin list
Update the `admin_emails` list in `navbar.py`:
```python
admin_emails = ['admin@cricpop.com', 'your-email@example.com']
```

### Option 2: Set admin role in user metadata (via Supabase Dashboard)
1. Go to Authentication > Users in Supabase Dashboard
2. Click on the user you want to make admin
3. Add to user_metadata:
```json
{
  "role": "admin"
}
```

## Verification

After setting up the tables, verify by:
1. Running the app and creating a prompt
2. Checking if the prompt is saved in `user_prompts` table
3. Logging in as admin user
4. Clicking "Admin Panel" button in navbar
5. Verifying you can see all users, prompts, and favorites

## Notes

- All tables use Row Level Security (RLS) for data protection
- Users can only access their own data
- Admins can view all data through specific policies
- Foreign key constraints ensure data integrity
