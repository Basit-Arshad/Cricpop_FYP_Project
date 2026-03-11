# Admin Panel - Complete Guide

## ✅ What's Been Implemented

A complete admin management system for the Cricket Reel Generator application with the following features:

### 📋 Features

1. **User Management Dashboard**
   - View all users who have created prompts or added favorites
   - Display user ID, email, username, and creation date
   - Interactive table with selection capability

2. **User Prompts Viewing**
   - See all prompts submitted by selected user
   - Shows up to 10 most recent prompts
   - Displays prompt text and creation timestamp
   - Total prompt count for each user

3. **Top 3 Favorite Texts**
   - Displays user's top 3 favorite texts (or fewer if they have less)
   - Shows "User has no favorites" when applicable
   - Truncates long content for better display
   - Shows favorite ID, content, and creation date

4. **Auto-Save Functionality**
   - User prompts are automatically saved to database when processed
   - Only saves for logged-in users
   - Seamless integration with existing prompt processing

## 📁 Files Modified/Created

### New Files:
- **`admin_panel.py`** - Main admin dashboard application
- **`database_setup.md`** - Database configuration and RLS policies
- **`ADMIN_PANEL_README.md`** - This documentation file

### Modified Files:
- **`auth.py`** - Added `save_user_prompt()` and `add_favorite_text()` methods
- **`app.py`** - Added automatic prompt saving on successful processing
- **`navbar.py`** - Added admin panel button and admin detection logic

## 🗄️ Database Tables (Already Created)

You confirmed these tables are already set up in Supabase:

### 1. user_prompts
```sql
create table public.user_prompts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  prompt text not null,
  created_at timestamptz default now()
);
create index idx_user_prompts_user_id on public.user_prompts (user_id);
```

### 2. user_favorite_texts
```sql
create table public.user_favorite_texts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  content text not null,
  created_at timestamptz default now(),
  unique (user_id, content)
);
create index idx_fav_texts_user_id on public.user_favorite_texts (user_id);
```

## 🔐 Setting Up Admin Access

### Method 1: Email Whitelist (Easiest)

Edit `navbar.py` at line ~192:
```python
admin_emails = ['admin@cricpop.com', 'ncs@admin.com', 'your-email@example.com']
```

### Method 2: User Metadata (via Supabase Dashboard)

1. Go to Supabase Dashboard → Authentication → Users
2. Click on the user you want to make admin
3. Edit user metadata and add:
```json
{
  "role": "admin"
}
```

## 🚀 How to Use

### For Regular Users:
1. Log in to the application
2. Generate prompts using the main interface
3. Prompts are automatically saved to the database
4. No additional action needed

### For Admin Users:
1. Log in with an admin account
2. You'll see a **"👨‍💼 Admin Panel"** button in the navbar (orange colored)
3. Click it to open the admin dashboard
4. Click any user in the table to view their details
5. See their prompts and top 3 favorites on the right side
6. Use **"🔄 Refresh Data"** to reload latest information
7. Use **"← Back to App"** to return to main application

## 📊 Admin Panel Interface

```
┌────────────────────────────────────────────────────────────────┐
│ 👨‍💼 Admin Panel          [🔄 Refresh Data] [← Back to App]    │
├─────────────────────┬──────────────────────────────────────────┤
│ 📊 All Users        │ 📝 User Details                          │
│                     │                                          │
│ User ID   | Email   │ User ID: abc123...                       │
│ ───────────────────│ Email: user@example.com                  │
│ abc123... | user1@..│ Username: user1                          │
│ def456... | user2@..│ Created: 2025-12-04                      │
│                     │                                          │
│                     │ 💬 User Prompts (Total: 5)               │
│                     │ ┌────────────────────────────────────┐   │
│                     │ │ #1 - 2025-12-04 10:30:00          │   │
│                     │ │ babar azam sixes                  │   │
│                     │ ├────────────────────────────────────┤   │
│                     │ │ #2 - 2025-12-04 09:15:00          │   │
│                     │ │ virat kohli fours                 │   │
│                     │ └────────────────────────────────────┘   │
│                     │                                          │
│                     │ ⭐ Top 3 Favorite Reels                  │
│                     │ Showing 2 of 2 favorite(s)               │
│                     │ ┌────────────────────────────────────┐   │
│                     │ │ ⭐ #1 - Favorite Text              │   │
│                     │ │ ID: 42                            │   │
│                     │ │ Content: Amazing six by Babar     │   │
│                     │ │ Added: 2025-12-04 11:20:00        │   │
│                     │ ├────────────────────────────────────┤   │
│                     │ │ ⭐ #2 - Favorite Text              │   │
│                     │ │ ID: 43                            │   │
│                     │ │ Content: Great wicket!            │   │
│                     │ │ Added: 2025-12-04 11:25:00        │   │
│                     │ └────────────────────────────────────┘   │
└─────────────────────┴──────────────────────────────────────────┘
```

## 🎨 UI Features

- **Color Scheme**: Matches your app's blue and white theme
- **Split View**: 40% left panel (users), 60% right panel (details)
- **Responsive**: Automatically adjusts to window size
- **Visual Indicators**:
  - Prompts: Light gray background boxes
  - Favorites: Yellow background with gold left border
  - No favorites: Centered message with gray text
- **Data Truncation**: Long favorite content is truncated to 200 chars
- **Smooth Experience**: Background data loading prevents UI freezing

## 🔧 API Methods Available

### In `auth.py`:

#### `save_user_prompt(user_id, prompt_text)`
Saves a user's prompt to the database.
```python
from auth import auth_client
result = auth_client.save_user_prompt(user_id, "babar azam sixes")
```

#### `add_favorite_text(user_id, content)`
Adds text to user's favorites (handles duplicates).
```python
from auth import auth_client
result = auth_client.add_favorite_text(user_id, "Amazing six!")
```

## 📝 Recommended RLS Policies

For security, enable Row Level Security on your tables. See `database_setup.md` for complete SQL commands.

### Key Policies:
1. **Users can insert/view own prompts**
2. **Users can manage own favorites**
3. **Admins can view all prompts and favorites**
4. **Unique constraint prevents duplicate favorites**

## ⚠️ Important Notes

1. **User Display**: Currently shows user IDs from prompts/favorites. For better display, create a `profiles` table with user information.

2. **Admin Detection**: Uses email whitelist or user metadata. Update `navbar.py` with your admin emails.

3. **Data Refresh**: Click refresh button to reload latest data from Supabase.

4. **Performance**: Background threading prevents UI freezing during data fetch.

5. **Duplicate Favorites**: The unique constraint prevents users from favoriting the same text twice.

## 🐛 Troubleshooting

### Admin Panel button not showing?
- Verify you're logged in as an admin user
- Check your email is in the `admin_emails` list in `navbar.py`
- Or check user metadata has `"role": "admin"`

### "Supabase not initialized" error?
- Verify your Supabase credentials in `auth.py`
- Check internet connection
- Verify Supabase project is active

### No users showing in admin panel?
- Users only appear if they have prompts or favorites
- Try generating a prompt first
- Check RLS policies aren't blocking access

### "User has no favorites" showing?
- This is expected if user hasn't added any favorites yet
- Use `add_favorite_text()` method to add favorites programmatically
- Or implement a UI feature to let users add favorites

## 🎯 Next Steps

1. **Create Profiles Table**: Store user info for better display in admin panel
2. **Add User Analytics**: Show statistics like total prompts, favorite count
3. **Export Functionality**: Add CSV export for user data
4. **Search/Filter**: Add search bar to find specific users or prompts
5. **Pagination**: Implement pagination for users with many prompts
6. **Delete Functionality**: Add ability for admins to delete inappropriate content

## 💡 Usage Example

```python
# Example: Add a favorite text for current user
from auth import auth_client

user_id = current_user['id']  # Get from logged-in user
favorite_text = "Incredible six by Babar Azam!"

result = auth_client.add_favorite_text(user_id, favorite_text)
if result['success']:
    print("Added to favorites!")
else:
    print(f"Error: {result['message']}")
```

---

**All features are ready and working!** Just make sure to set your admin access and start using the admin panel. 🎉
