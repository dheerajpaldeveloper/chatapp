-- Safe update script - only adds missing columns and policies

-- Add missing columns to chats table (if they don't exist)
ALTER TABLE chats ADD COLUMN IF NOT EXISTS user1_id uuid references auth.users(id);
ALTER TABLE chats ADD COLUMN IF NOT EXISTS user2_id uuid references auth.users(id);
ALTER TABLE chats ADD COLUMN IF NOT EXISTS user1_name text;
ALTER TABLE chats ADD COLUMN IF NOT EXISTS user2_name text;
ALTER TABLE chats ADD COLUMN IF NOT EXISTS last_message text;
ALTER TABLE chats ADD COLUMN IF NOT EXISTS last_message_at timestamp;
ALTER TABLE chats ADD COLUMN IF NOT EXISTS chat_type text default 'group';

-- Update existing policies (drop old ones first)
DROP POLICY IF EXISTS "Anyone can view chats" ON chats;
DROP POLICY IF EXISTS "Anyone can insert chats" ON chats;

-- Create new policies for chats
CREATE POLICY "Users can view their chats" ON chats FOR SELECT USING (
  auth.uid() = user1_id OR 
  auth.uid() = user2_id
);

CREATE POLICY "Users can create chats" ON chats FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Create profiles for existing users (if they don't have profiles)
INSERT INTO profiles (id, username, full_name, avatar_url)
SELECT 
  id,
  split_part(email, '@', 1) as username,
  split_part(email, '@', 1) as full_name,
  'https://ui-avatars.com/api/?name=' || split_part(email, '@', 1) || '&background=random' as avatar_url
FROM auth.users
WHERE id NOT IN (SELECT id FROM profiles);

-- Update existing chats with user names
UPDATE chats 
SET user1_name = 'dheerajpalpro', user2_name = 'dheerajpaldeveloper'
WHERE user1_id IS NOT NULL AND user2_id IS NOT NULL AND user1_name IS NULL;
