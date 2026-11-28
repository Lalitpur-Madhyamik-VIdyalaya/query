-- QUERY: The Lost Database — Seed Chapters, Missions, Achievements & Demo Accounts
-- Version: 0002

-- Seed Chapters
INSERT OR IGNORE INTO chapters (id, chapter_number, slug, title, completion_bonus_xp) VALUES
  ('ch-01', 1, 'the-missing-records', 'The Missing Records', 150),
  ('ch-02', 2, 'the-first-suspect', 'The First Suspect', 150),
  ('ch-03', 3, 'hidden-connections', 'Hidden Connections', 150),
  ('ch-04', 4, 'the-financial-trail', 'The Financial Trail', 150),
  ('ch-05', 5, 'the-network', 'The Network', 150),
  ('ch-06', 6, 'deleted-evidence', 'Deleted Evidence', 150),
  ('ch-07', 7, 'the-insider', 'The Insider', 150),
  ('ch-08', 8, 'the-final-investigation', 'The Final Investigation', 150);

-- Seed Missions (24 Story Missions)
INSERT OR IGNORE INTO missions (id, chapter_id, order_in_chapter, code, title, difficulty, xp_reward, is_boss) VALUES
  ('m-01-01', 'ch-01', 1, 'OP-01.1', 'Vault Manifest Sweep', 'easy', 10, 0),
  ('m-01-02', 'ch-01', 2, 'OP-01.2', 'Citizen Registry Extraction', 'easy', 10, 0),
  ('m-01-03', 'ch-01', 3, 'OP-01.3', 'Incident Telemetry Baseline', 'medium', 25, 0),

  ('m-02-01', 'ch-02', 1, 'OP-02.1', 'The 02:00 AM Window', 'easy', 10, 0),
  ('m-02-02', 'ch-02', 2, 'OP-02.2', 'Anomalous Maintenance Access', 'medium', 25, 0),
  ('m-02-03', 'ch-02', 3, 'OP-02.3', 'Decommissioned Relay Hunt', 'medium', 25, 0),

  ('m-03-01', 'ch-03', 1, 'OP-03.1', 'Unique Relay Nodes', 'easy', 10, 0),
  ('m-03-02', 'ch-03', 2, 'OP-03.2', 'Top Exfiltration Bursts', 'medium', 25, 0),
  ('m-03-03', 'ch-03', 3, 'OP-03.3', 'Encrypted Timeline Reconstruction', 'hard', 50, 0),

  ('m-04-01', 'ch-04', 1, 'OP-04.1', 'Clearinghouse Volume Audit', 'easy', 10, 0),
  ('m-04-02', 'ch-04', 2, 'OP-04.2', 'Structured Transfer Detection', 'medium', 25, 0),
  ('m-04-03', 'ch-04', 3, 'OP-04.3', 'Boss: The Syndicate Threshold', 'boss', 100, 1),

  ('m-05-01', 'ch-05', 1, 'OP-05.1', 'Beneficial Ownership Link', 'medium', 25, 0),
  ('m-05-02', 'ch-05', 2, 'OP-05.2', 'Ghosts in the Exit Roster', 'medium', 25, 0),
  ('m-05-03', 'ch-05', 3, 'OP-05.3', 'Three-Table Conspiracy Chain', 'hard', 50, 0),

  ('m-06-01', 'ch-06', 1, 'OP-06.1', 'Scrubbed Audit Columns', 'easy', 10, 0),
  ('m-06-02', 'ch-06', 2, 'OP-06.2', 'Subquery: The Targeted Witnesses', 'medium', 25, 0),
  ('m-06-03', 'ch-06', 3, 'OP-06.3', 'EXISTS: Unbacked Shadow Deletions', 'hard', 50, 0),

  ('m-07-01', 'ch-07', 1, 'OP-07.1', 'Restore Missing Checksum', 'medium', 25, 0),
  ('m-07-02', 'ch-07', 2, 'OP-07.2', 'Revoke Compromised Credentials', 'medium', 25, 0),
  ('m-07-03', 'ch-07', 3, 'OP-07.3', 'Purge Forged Alibi Entries', 'hard', 50, 0),

  ('m-08-01', 'ch-08', 1, 'OP-08.1', 'Shadow Mirror Parity Report', 'hard', 50, 0),
  ('m-08-02', 'ch-08', 2, 'OP-08.2', 'Above-Average Syndicate Flows', 'hard', 50, 0),
  ('m-08-03', 'ch-08', 3, 'OP-08.BOSS', 'FINAL BOSS: The Lost Database Indictment', 'boss', 100, 1);

-- Seed Achievements (12)
INSERT OR IGNORE INTO achievements (id, code, title, description, category, xp_bonus) VALUES
  ('ach_first_query', 'FIRST_QUERY', 'First Query', 'Execute your first successful SQL query in the DATA BUREAU terminal.', 'investigation', 15),
  ('ach_detective', 'DETECTIVE', 'Detective', 'Complete your first investigation mission and log verified evidence.', 'investigation', 20),
  ('ach_perfectionist', 'PERFECTIONIST', 'Perfectionist', 'Complete a mission without opening any hints.', 'mastery', 25),
  ('ach_join_master', 'JOIN_MASTER', 'JOIN Master', 'Complete all multi-table JOIN missions in Chapter 05 — The Network.', 'mastery', 50),
  ('ach_night_owl', 'NIGHT_OWL', 'Night Owl', 'Complete a Daily Challenge briefing.', 'consistency', 25),
  ('ach_archive_recovered', 'ARCHIVE_RECOVERED', 'Archive Recovered', 'Complete Chapter 08 and resolve the mystery of The Lost Database.', 'story', 100),
  ('ach_filter_specialist', 'FILTER_SPECIALIST', 'Signal From Noise', 'Complete Chapter 02 — The First Suspect using precision WHERE filters.', 'investigation', 25),
  ('ach_financial_auditor', 'FINANCIAL_AUDITOR', 'Forensic Auditor', 'Complete Chapter 04 — The Financial Trail using aggregate analysis.', 'mastery', 35),
  ('ach_ghost_hunter', 'GHOST_HUNTER', 'Ghost Hunter', 'Uncover erased evidence using NULL checks and subqueries in Chapter 06.', 'investigation', 40),
  ('ach_data_surgeon', 'DATA_SURGEON', 'Data Surgeon', 'Safely repair corrupted archive tables using INSERT, UPDATE, and DELETE in Chapter 07.', 'mastery', 45),
  ('ach_streak_3', 'STREAK_3', 'Consistent Operative', 'Maintain a 3-day investigation streak.', 'consistency', 30),
  ('ach_boss_slayer', 'BOSS_SLAYER', 'Case Breaker', 'Crack a Boss Investigation challenge.', 'story', 50);

-- Seed Demo Accounts (PBKDF2-SHA256, 100000 iterations)
-- teacher / BureauAdmin2042!
-- alex.mercer / Query2042!
-- maya.lin / Query2042!
INSERT OR IGNORE INTO users (id, username, password_hash, role, must_change_password, is_active) VALUES
  ('usr_teacher_01', 'teacher', 'pbkdf2_sha256:100000:a1b2c3d4e5f60718293a4b5c6d7e8f90:59e2f5aa37aad7064cf11a93caa96d87e95d9d3647d1c6c86662a729cc7ca93c', 'teacher', 0, 1),
  ('usr_student_01', 'alex.mercer', 'pbkdf2_sha256:100000:11223344556677889900aabbccddeeff:7e3637d2defea13adaabc75df9b3134e667b8852e593859f38aaa797ccb3b979', 'student', 0, 1),
  ('usr_student_02', 'maya.lin', 'pbkdf2_sha256:100000:ffeeddccbbaa00998877665544332211:2ea4a4dcae6e5d90da92863384c104f43a154499bf0d9561a0259eecf698f33a', 'student', 0, 1);

INSERT OR IGNORE INTO profiles (user_id, display_name, total_xp, level, current_chapter_number) VALUES
  ('usr_teacher_01', 'Prof. Sarah Jenkins', 0, 1, 8),
  ('usr_student_01', 'Agent Mercer', 0, 1, 1),
  ('usr_student_02', 'Analyst Maya', 0, 1, 1);

INSERT OR IGNORE INTO daily_streaks (user_id, current_streak, longest_streak) VALUES
  ('usr_teacher_01', 0, 0),
  ('usr_student_01', 0, 0),
  ('usr_student_02', 0, 0);

INSERT OR IGNORE INTO classes (id, name, code, description, teacher_id) VALUES
  ('cls_demo_01', 'CS-2042 — Database Systems A', 'CS2042A', 'Fall Cohort — Relational Forensics & SQL Fundamentals', 'usr_teacher_01');

INSERT OR IGNORE INTO class_members (id, class_id, user_id) VALUES
  ('cm_01', 'cls_demo_01', 'usr_student_01'),
  ('cm_02', 'cls_demo_01', 'usr_student_02');

INSERT OR IGNORE INTO access_codes (id, code, class_id, created_by, max_uses, uses_count, is_active) VALUES
  ('ac_demo_01', 'NEOTERRA-2042', 'cls_demo_01', 'usr_teacher_01', 100, 2, 1);
