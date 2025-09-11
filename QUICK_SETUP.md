# Quick Setup Guide

## 🚀 **Step 1: Create Basic Tables**

Run this SQL in your Supabase SQL Editor:

```sql
-- Create profiles table
CREATE TABLE profiles (
  id uuid references auth.users(id) primary key,
  username text unique,
  full_name text,
  avatar_url text,
  status text default 'Online',
  last_seen timestamp default now(),
  created_at timestamp default now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can view profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Update chats table
ALTER TABLE chats ADD COLUMN user1_id uuid references auth.users(id);
ALTER TABLE chats ADD COLUMN user2_id uuid references auth.users(id);
ALTER TABLE chats ADD COLUMN user1_name text;
ALTER TABLE chats ADD COLUMN user2_name text;
ALTER TABLE chats ADD COLUMN last_message text;
ALTER TABLE chats ADD COLUMN last_message_at timestamp;
ALTER TABLE chats ADD COLUMN chat_type text default 'group';

-- Create profiles for existing users
INSERT INTO profiles (id, username, full_name, avatar_url)
SELECT 
  id,
  split_part(email, '@', 1) as username,
  split_part(email, '@', 1) as full_name,
  'https://ui-avatars.com/api/?name=' || split_part(email, '@', 1) || '&background=random' as avatar_url
FROM auth.users
WHERE id NOT IN (SELECT id FROM profiles);
```

## 🎯 **Step 2: Test Your App**

1. **Start your app**: `npm run dev`
2. **Open**: `http://localhost:3000`
3. **Sign up** with 2 different accounts
4. **Test chatting** between the accounts

## ✅ **What You'll See:**

- **Left Sidebar**: User list with avatars
- **Main Chat**: Message bubbles
- **Right Sidebar**: Chat details and settings
- **Real-time**: Messages appear instantly

## 🔧 **If You Get Errors:**

The app now has **fallback mock data** so it will work even without the profiles table. You'll see demo users in the sidebar.

**Your beautiful chat app is ready to use!** 🎉
