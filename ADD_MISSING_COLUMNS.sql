-- Add missing columns to existing chats table
ALTER TABLE chats ADD COLUMN IF NOT EXISTS user1_name text;
ALTER TABLE chats ADD COLUMN IF NOT EXISTS user2_name text;

-- Update existing chats with user names (if you have existing data)
-- This will help populate the user names for existing chats
UPDATE chats 
SET user1_name = 'dheerajpalpro', user2_name = 'dheerajpaldeveloper'
WHERE user1_id IS NOT NULL AND user2_id IS NOT NULL;
