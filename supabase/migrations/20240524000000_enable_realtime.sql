-- Enable realtime for messages and conversations tables
alter publication supabase_realtime add table messages;
alter publication supabase_realtime add table conversations;
