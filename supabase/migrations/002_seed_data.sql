-- Seed data for games
INSERT INTO public.games (id, name, description, min_players, max_players, estimated_duration_minutes, game_config, is_active) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'Word Battle', 'Fast-paced word guessing game where players compete to find words from scrambled letters', 2, 6, 5, '{"rounds": 5, "timePerRound": 30, "wordLength": [4, 8]}', true),
  ('550e8400-e29b-41d4-a716-446655440002', 'Math Rush', 'Quick math challenges where speed and accuracy determine the winner', 2, 8, 3, '{"difficulty": "medium", "operations": ["addition", "subtraction", "multiplication"], "timeLimit": 20}', true),
  ('550e8400-e29b-41d4-a716-446655440003', 'Memory Master', 'Test your memory with increasingly complex patterns and sequences', 2, 4, 4, '{"maxSequenceLength": 10, "patternTypes": ["colors", "numbers", "shapes"], "difficultyIncrease": true}', true);

-- Seed achievements
INSERT INTO public.achievements (name, description, icon, type, game_id, requirements, points) VALUES
  -- Word Battle achievements
  ('First Word', 'Play your first game of Word Battle', '🎯', 'special', '550e8400-e29b-41d4-a716-446655440001', '{"gamesPlayed": 1}', 10),
  ('Word Master', 'Score 100+ points in a single Word Battle game', '🏆', 'score', '550e8400-e29b-41d4-a716-446655440001', '{"singleGameScore": 100}', 25),
  ('Speed Demon', 'Win 5 games in a row', '⚡', 'streak', '550e8400-e29b-41d4-a716-446655440001', '{"winStreak": 5}', 50),
  ('Vocabulary King', 'Play 50 games of Word Battle', '👑', 'special', '550e8400-e29b-41d4-a716-446655440001', '{"gamesPlayed": 50}', 100),
  
  -- Math Rush achievements
  ('Number Cruncher', 'Play your first game of Math Rush', '🔢', 'special', '550e8400-e29b-41d4-a716-446655440002', '{"gamesPlayed": 1}', 10),
  ('Lightning Fast', 'Complete 10 problems in under 30 seconds', '⚡', 'time', '550e8400-e29b-41d4-a716-446655440002', '{"problemsInTime": 10, "timeLimit": 30}', 30),
  ('Perfect Score', 'Get 100% accuracy in a Math Rush game', '💯', 'score', '550e8400-e29b-41d4-a716-446655440002', '{"accuracy": 100}', 40),
  ('Math Wizard', 'Play 30 games of Math Rush', '🧙', 'special', '550e8400-e29b-41d4-a716-446655440002', '{"gamesPlayed": 30}', 75),
  
  -- Memory Master achievements
  ('Memory Lane', 'Play your first game of Memory Master', '🧠', 'special', '550e8400-e29b-41d4-a716-446655440003', '{"gamesPlayed": 1}', 10),
  ('Pattern Pro', 'Complete a sequence of length 8 or more', '🎨', 'score', '550e8400-e29b-41d4-a716-446655440003', '{"maxSequenceLength": 8}', 35),
  ('Focus Master', 'Win 3 games in a row', '🎯', 'streak', '550e8400-e29b-41d4-a716-446655440003', '{"winStreak": 3}', 45),
  ('Memory Legend', 'Play 25 games of Memory Master', '🏅', 'special', '550e8400-e29b-41d4-a716-446655440003', '{"gamesPlayed": 25}', 60),
  
  -- Social achievements
  ('Social Butterfly', 'Add 5 friends', '🦋', 'social', NULL, '{"friendsCount": 5}', 20),
  ('Team Player', 'Play 10 multiplayer games', '🤝', 'social', NULL, '{"multiplayerGames": 10}', 30),
  ('Chatty Cathy', 'Send 100 messages', '💬', 'social', NULL, '{"messagesSent": 100}', 15),
  
  -- Special achievements
  ('Early Bird', 'Play your first game within 24 hours of registration', '🐦', 'special', NULL, '{"firstGameWithinHours": 24}', 25),
  ('Night Owl', 'Play a game between midnight and 6 AM', '🦉', 'special', NULL, '{"nightGame": true}', 20),
  ('Century Club', 'Play 100 total games', '💯', 'special', NULL, '{"totalGames": 100}', 150),
  ('Unstoppable', 'Win 10 games in a row across any game', '🚀', 'streak', NULL, '{"totalWinStreak": 10}', 100);
