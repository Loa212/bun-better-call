-- Add user_id column to todos table
ALTER TABLE todos ADD COLUMN user_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE;

-- Create index for better performance
CREATE INDEX todos_user_id_idx ON todos (user_id);