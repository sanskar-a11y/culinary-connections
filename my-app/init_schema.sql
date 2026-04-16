-- Create Profiles table (bound to auth.users)
create table if not exists public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  name text,
  handle text,
  avatar text,
  color text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;

drop policy if exists "Public profiles are viewable by everyone." on profiles;
create policy "Public profiles are viewable by everyone." on profiles for select using (true);

drop policy if exists "Users can insert their own profile." on profiles;
create policy "Users can insert their own profile." on profiles for insert with check (auth.uid()::uuid = id);

drop policy if exists "Users can update own profile." on profiles;
create policy "Users can update own profile." on profiles for update using (auth.uid()::uuid = id);

-- Create Posts table
create table if not exists public.posts (
  id uuid default gen_random_uuid() primary key,
  author_id uuid references public.profiles(id) not null,
  text text not null,
  likes integer default 0,
  shares integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.posts enable row level security;

drop policy if exists "Posts are viewable by everyone." on posts;
create policy "Posts are viewable by everyone." on posts for select using (true);

drop policy if exists "Authenticated users can post." on posts;
create policy "Authenticated users can post." on posts for insert with check (auth.uid()::uuid = author_id);

drop policy if exists "Users can update own post." on posts;
create policy "Users can update own post." on posts for update using (auth.uid()::uuid = author_id);

drop policy if exists "Users can delete own post." on posts;
create policy "Users can delete own post." on posts for delete using (auth.uid()::uuid = author_id);

-- Create Comments table
create table if not exists public.comments (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  author_id uuid references public.profiles(id) not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.comments enable row level security;

drop policy if exists "Comments are viewable by everyone." on comments;
create policy "Comments are viewable by everyone." on comments for select using (true);

drop policy if exists "Authenticated users can comment." on comments;
create policy "Authenticated users can comment." on comments for insert with check (auth.uid()::uuid = author_id);

-- Create Conversations table
create table if not exists public.conversations (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.conversations enable row level security;

drop policy if exists "Conversations viewable by participants" on conversations;
create policy "Conversations viewable by participants" on conversations for select using (true);

-- Create Conversation Participants table
create table if not exists public.conversation_participants (
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  user_id uuid references public.profiles(id) not null,
  primary key (conversation_id, user_id)
);

alter table public.conversation_participants enable row level security;

drop policy if exists "Participants viewable by everyone" on conversation_participants;
create policy "Participants viewable by everyone" on conversation_participants for select using (true);

drop policy if exists "Users can add themselves to conversations" on conversation_participants;
create policy "Users can add themselves to conversations" on conversation_participants for insert with check (auth.uid()::uuid = user_id);

-- Create Messages table
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) not null,
  text text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.messages enable row level security;

drop policy if exists "Messages viewable by anyone in conversation" on messages;
create policy "Messages viewable by anyone in conversation" on messages for select using (true);

drop policy if exists "Users can send messages" on messages;
create policy "Users can send messages" on messages for insert with check (auth.uid()::uuid = sender_id);


-- Create trigger to automatically create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, name, handle, avatar, color)
  values (
    new.id, 
    new.email, 
    coalesce(new.raw_user_meta_data->>'name', 'New Chef'),
    '@' || split_part(new.email, '@', 1),
    upper(substring(coalesce(new.raw_user_meta_data->>'name', 'N') from 1 for 1)),
    'bg-' || (array['orange-500', 'emerald-500', 'amber-500', 'blue-500', 'red-500'])[floor(random() * 5 + 1)]
  );
  return new;
end;
$$ language plpgsql security definer;

-- Recreate trigger idempotently without DROP on auth.users
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created') THEN
    create trigger on_auth_user_created
      after insert on auth.users
      for each row execute procedure public.handle_new_user();
  END IF;
END $$;

-- Enable Realtime for specific tables natively (non-destructive)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    create publication supabase_realtime;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'posts') THEN
    alter publication supabase_realtime add table posts;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'comments') THEN
    alter publication supabase_realtime add table comments;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'messages') THEN
    alter publication supabase_realtime add table messages;
  END IF;
END $$;
