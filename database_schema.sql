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

-- Update chats table for user-to-user and group chats
ALTER TABLE chats ADD COLUMN user1_id uuid references auth.users(id);
ALTER TABLE chats ADD COLUMN user2_id uuid references auth.users(id);
ALTER TABLE chats ADD COLUMN user1_name text;
ALTER TABLE chats ADD COLUMN user2_name text;
ALTER TABLE chats ADD COLUMN last_message text;
ALTER TABLE chats ADD COLUMN last_message_at timestamp;
ALTER TABLE chats ADD COLUMN chat_type text default 'group'; -- 'group' or 'direct'

-- Create chat_participants table for group chats
CREATE TABLE chat_participants (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid references chats(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  joined_at timestamp default now(),
  UNIQUE(chat_id, user_id)
);

-- Enable RLS on new tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_participants ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
CREATE POLICY "Anyone can view profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Create policies for chat_participants
CREATE POLICY "Users can view their chat participants" ON chat_participants FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert chat participants" ON chat_participants FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Update existing policies
DROP POLICY IF EXISTS "Anyone can view chats" ON chats;
DROP POLICY IF EXISTS "Anyone can insert chats" ON chats;

CREATE POLICY "Users can view their chats" ON chats FOR SELECT USING (
  auth.uid() = user1_id OR 
  auth.uid() = user2_id OR 
  auth.uid() IN (SELECT user_id FROM chat_participants WHERE chat_id = chats.id)
);

CREATE POLICY "Users can create chats" ON chats FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Create function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, username, full_name, avatar_url)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'https://ui-avatars.com/api/?name=' || COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)) || '&background=random'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
