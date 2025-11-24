-- Enable necessary extensions
create extension if not exists "uuid-ossp";
create extension if not exists "vector"; -- For AI embeddings if needed later

-- Create profiles table (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  full_name text,
  avatar_url text,
  phone text,
  location text,
  role text default 'wenzien' check (role in ('wenzien', 'wenzeur', 'admin')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create categories table
create table public.categories (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text not null unique,
  icon text, -- Lucide icon name
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create products table
create table public.products (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  slug text not null unique,
  description text,
  price numeric not null,
  currency text default 'USD',
  category_id uuid references public.categories(id) on delete set null,
  seller_id uuid references public.profiles(id) on delete cascade not null,
  image_url text,
  additional_images text[],
  location text,
  is_new boolean default false,
  views integer default 0,
  likes integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create conversations table
create table public.conversations (
  id uuid default uuid_generate_v4() primary key,
  participant1_id uuid references public.profiles(id) not null,
  participant2_id uuid references public.profiles(id) not null,
  last_message_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(participant1_id, participant2_id)
);

-- Create messages table
create table public.messages (
  id uuid default uuid_generate_v4() primary key,
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) not null,
  content text not null,
  is_read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- RLS Policies

-- Profiles: Public read, Self update
create policy "Public profiles are viewable by everyone."
  on public.profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on public.profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on public.profiles for update
  using ( auth.uid() = id );

-- Categories: Public read, Admin write (simplified to authenticated for now or manual insert)
create policy "Categories are viewable by everyone."
  on public.categories for select
  using ( true );

-- Products: Public read, Seller insert/update
create policy "Products are viewable by everyone."
  on public.products for select
  using ( true );

create policy "Authenticated users can create products."
  on public.products for insert
  with check ( auth.role() = 'authenticated' );

create policy "Users can update own products."
  on public.products for update
  using ( auth.uid() = seller_id );

create policy "Users can delete own products."
  on public.products for delete
  using ( auth.uid() = seller_id );

-- Conversations: Participants read/write
create policy "Users can view their own conversations."
  on public.conversations for select
  using ( auth.uid() = participant1_id or auth.uid() = participant2_id );

create policy "Users can create conversations."
  on public.conversations for insert
  with check ( auth.uid() = participant1_id or auth.uid() = participant2_id );

-- Messages: Participants read/write
create policy "Users can view messages in their conversations."
  on public.messages for select
  using (
    exists (
      select 1 from public.conversations
      where id = messages.conversation_id
      and (participant1_id = auth.uid() or participant2_id = auth.uid())
    )
  );

create policy "Users can insert messages in their conversations."
  on public.messages for insert
  with check (
    auth.uid() = sender_id and
    exists (
      select 1 from public.conversations
      where id = messages.conversation_id
      and (participant1_id = auth.uid() or participant2_id = auth.uid())
    )
  );

-- Trigger to handle new user creation
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ANALYTICS TABLES

-- Interaction Logs (Views, Clicks, Shares, Likes)
create table public.interaction_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete set null,
  product_id uuid references public.products(id) on delete cascade,
  interaction_type text not null check (interaction_type in ('view', 'click', 'share', 'like', 'contact')),
  metadata jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Search Logs
create table public.search_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete set null,
  query text not null,
  filters jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Product Scores (Calculated daily)
create table public.product_scores (
  product_id uuid references public.products(id) on delete cascade primary key,
  score numeric default 0,
  last_calculated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for Analytics

alter table public.interaction_logs enable row level security;
alter table public.search_logs enable row level security;
alter table public.product_scores enable row level security;

-- Interaction Logs: Public insert (anon can view/click), Admin view
create policy "Anyone can insert interactions"
  on public.interaction_logs for insert
  with check (true);

create policy "Admins can view interactions"
  on public.interaction_logs for select
  using (auth.role() = 'service_role'); -- or specific admin check

-- Search Logs: Public insert, Admin view
create policy "Anyone can insert search logs"
  on public.search_logs for insert
  with check (true);

-- Product Scores: Public read, Service Role write
create policy "Public can view scores"
  on public.product_scores for select
  using (true);
