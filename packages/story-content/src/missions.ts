import type { MissionDefinition } from '@query/shared-types';
import { XP_REWARDS } from '@query/shared-types';

export const MISSIONS: MissionDefinition[] = [
  // ==================== CHAPTER 01: THE EMPTY VAULT ====================
  {
    id: 'm-01-01',
    chapterId: 'ch-01',
    orderInChapter: 1,
    code: 'Q-01.1',
    title: 'Check the Castle Vaults',
    difficulty: 'easy',
    xpReward: XP_REWARDS.easy,
    sqlConcepts: ['SELECT *', 'FROM'],
    storyContext:
      'Archmage Lyra wants to see which royal vault is missing its magical records. Let’s look at the entire `vault_partitions` table!',
    briefing:
      'Show all columns and all rows from the `vault_partitions` table.',
    objective: 'Write a query to select everything (`*`) from `vault_partitions`.',
    hints: [
      'In SQL, `SELECT * FROM table_name;` shows every column and row in a table.',
      'Try typing: `SELECT * FROM vault_partitions;`',
    ],
    debriefSpeakerId: 'marcus',
    debriefMessage:
      'Great start! Look at `VAULT-C04`—it has 0 rows left, even though its magic lock still says ONLINE!',
    evidenceTag: 'VAULT-CHECK-01',
  },
  {
    id: 'm-01-02',
    chapterId: 'ch-01',
    orderInChapter: 2,
    code: 'Q-01.2',
    title: 'The Villager Scroll',
    difficulty: 'easy',
    xpReward: XP_REWARDS.easy,
    sqlConcepts: ['SELECT columns'],
    storyContext:
      'The villager scroll has lots of extra details we don’t need right now. Let’s pick just three columns: each villager’s ID, name, and home sector.',
    briefing:
      'Select only `citizen_id`, `full_name`, and `sector` from the `citizens` table.',
    objective: 'Select `citizen_id`, `full_name`, and `sector` from `citizens`.',
    hints: [
      'Instead of `*`, list the exact column names separated by commas.',
      'Write: `SELECT citizen_id, full_name, sector FROM citizens;`',
    ],
    debriefSpeakerId: 'vance',
    debriefMessage:
      'Well done! Notice that all the villagers from Sector 4 are missing from this scroll.',
    evidenceTag: 'VILLAGER-LIST-01',
  },
  {
    id: 'm-01-03',
    chapterId: 'ch-01',
    orderInChapter: 3,
    code: 'Q-01.3',
    title: 'The Silenced Alarm Bells',
    difficulty: 'medium',
    xpReward: XP_REWARDS.medium,
    sqlConcepts: ['SELECT columns'],
    storyContext:
      'The castle’s enchanted alarm bells log every event in `system_alerts`. Let’s check when the bells rang last night.',
    briefing:
      'Select `alert_code`, `vault_code`, and `logged_at` from the `system_alerts` table.',
    objective: 'Select `alert_code`, `vault_code`, and `logged_at` from `system_alerts`.',
    hints: [
      'Check the `system_alerts` table on the left panel to see the exact column names.',
      'Write: `SELECT alert_code, vault_code, logged_at FROM system_alerts;`',
    ],
    debriefSpeakerId: 'marcus',
    debriefMessage:
      'Aha! Someone cast a silence spell on `VAULT-C04` right before the records vanished. Chapter 01 complete!',
    evidenceTag: 'ALARM-BELL-01',
  },

  // ==================== CHAPTER 02: THE MISSING KEY ====================
  {
    id: 'm-02-01',
    chapterId: 'ch-02',
    orderInChapter: 1,
    code: 'Q-02.1',
    title: 'High-Rank Castle Keys',
    difficulty: 'easy',
    xpReward: XP_REWARDS.easy,
    sqlConcepts: ['WHERE', '>='],
    storyContext:
      'Only someone with a high-rank key (`clearance_level >= 7`) could open the Royal Vault. Let’s filter the `access_logs` table!',
    briefing:
      'Select `log_id`, `employee_name`, `terminal_id`, and `clearance_level` from `access_logs` where `clearance_level >= 7`.',
    objective: 'Filter `access_logs` for `clearance_level >= 7`, returning `log_id`, `employee_name`, `terminal_id`, and `clearance_level`.',
    hints: [
      'Use a `WHERE` clause after `FROM access_logs` to filter rows.',
      'Add: `WHERE clearance_level >= 7;`',
    ],
    debriefSpeakerId: 'marcus',
    debriefMessage:
      'That narrows it down to just a few high-rank keyholders!',
    evidenceTag: 'HIGH-KEYS-02',
  },
  {
    id: 'm-02-02',
    chapterId: 'ch-02',
    orderInChapter: 2,
    code: 'Q-02.2',
    title: 'The Secret Door in Sector 7',
    difficulty: 'medium',
    xpReward: XP_REWARDS.medium,
    sqlConcepts: ['WHERE', 'AND'],
    storyContext:
      'We’re looking for a sneaky `OVERRIDE` spell used in `Sector 7`. Let’s combine two conditions with `AND`!',
    briefing:
      'From `access_logs`, select `log_id`, `token_code`, `employee_name`, and `login_time` where `action_type = \'OVERRIDE\'` AND `sector = \'Sector 7\'`.',
    objective: 'Filter `access_logs` where `action_type = \'OVERRIDE\'` AND `sector = \'Sector 7\'`.',
    hints: [
      'Put text values inside single quotes like `\'OVERRIDE\'` and `\'Sector 7\'`.',
      'Combine both rules with `AND`: `WHERE action_type = \'OVERRIDE\' AND sector = \'Sector 7\'`.',
    ],
    debriefSpeakerId: 'vance',
    debriefMessage:
      'Look at that—key `SL-884` (Sir Rowan’s key) opened the Sector 7 door!',
    evidenceTag: 'DOOR-S7-02',
  },
  {
    id: 'm-02-03',
    chapterId: 'ch-02',
    orderInChapter: 3,
    code: 'Q-02.3',
    title: 'Old Back-Door Passages',
    difficulty: 'medium',
    xpReward: XP_REWARDS.medium,
    sqlConcepts: ['LIKE', 'OR'],
    storyContext:
      'Old secret doors start with `MAINT-S7`. Find every log entry that used a `MAINT-S7%` door OR has status `\'FLAGGED\'`.',
    briefing:
      'Select `log_id`, `token_code`, `terminal_id`, and `status` from `access_logs` where `terminal_id LIKE \'MAINT-S7%\'` OR `status = \'FLAGGED\'`.',
    objective: 'Use `LIKE \'MAINT-S7%\'` OR `status = \'FLAGGED\'` on `access_logs`.',
    hints: [
      'The `%` symbol in `LIKE \'MAINT-S7%\'` matches anything starting with `MAINT-S7`.',
      'Use `OR` so a row matches if EITHER condition is true.',
    ],
    debriefSpeakerId: 'marcus',
    debriefMessage:
      'Two hidden back doors were opened right before midnight. Off to the Night Market next!',
    evidenceTag: 'BACKDOOR-02',
  },

  // ==================== CHAPTER 03: THE NIGHT MARKET ====================
  {
    id: 'm-03-01',
    chapterId: 'ch-03',
    orderInChapter: 1,
    code: 'Q-03.1',
    title: 'Unique Smuggling Tunnels',
    difficulty: 'easy',
    xpReward: XP_REWARDS.easy,
    sqlConcepts: ['DISTINCT', 'ORDER BY'],
    storyContext:
      'Nyx’s delivery scroll lists the same tunnel names over and over. Let’s get a clean list of each unique `relay_node` sorted A to Z.',
    briefing:
      'Select `DISTINCT relay_node` from `comm_packets`, ordered by `relay_node ASC`.',
    objective: 'Return unique `relay_node` names from `comm_packets`, sorted alphabetically (`ASC`).',
    hints: [
      'Put `DISTINCT` right after `SELECT` to remove duplicates.',
      'Write: `SELECT DISTINCT relay_node FROM comm_packets ORDER BY relay_node ASC;`',
    ],
    debriefSpeakerId: 'kira',
    debriefMessage:
      'See `RELAY-09`? That tunnel isn’t on any royal map!',
    evidenceTag: 'TUNNELS-03',
  },
  {
    id: 'm-03-02',
    chapterId: 'ch-03',
    orderInChapter: 2,
    code: 'Q-03.2',
    title: 'The 3 Heaviest Crates',
    difficulty: 'medium',
    xpReward: XP_REWARDS.medium,
    sqlConcepts: ['ORDER BY DESC', 'LIMIT'],
    storyContext:
      'The stolen Grimoire pages and Crown are heavy! Sort `comm_packets` from largest `payload_mb` to smallest and show only the top 3.',
    briefing:
      'Select `packet_id`, `relay_node`, `destination_subnet`, and `payload_mb` from `comm_packets`, ordered by `payload_mb DESC`, with `LIMIT 3`.',
    objective: 'Return the top 3 largest rows from `comm_packets` by `payload_mb DESC`.',
    hints: [
      'Use `ORDER BY payload_mb DESC` to put the biggest numbers at the top.',
      'Add `LIMIT 3` at the very end.',
    ],
    debriefSpeakerId: 'marcus',
    debriefMessage:
      'All three giant crates went through `RELAY-09`! The treasure was smuggled out of the city.',
    evidenceTag: 'CRATES-TOP3-03',
  },
  {
    id: 'm-03-03',
    chapterId: 'ch-03',
    orderInChapter: 3,
    code: 'Q-03.3',
    title: 'Trace the Sealed Crates',
    difficulty: 'hard',
    xpReward: XP_REWARDS.hard,
    sqlConcepts: ['WHERE', 'AND', 'ORDER BY'],
    storyContext:
      'Find all magically sealed crates (`encrypted = 1`) sent through `RELAY-09` weighing over 50 (`payload_mb > 50`), in time order.',
    briefing:
      'Select `packet_id`, `sent_at`, `payload_mb`, and `destination_subnet` from `comm_packets` where `relay_node = \'RELAY-09\'`, `encrypted = 1`, and `payload_mb > 50`, ordered by `sent_at ASC`.',
    objective: 'Filter `comm_packets` for `RELAY-09`, `encrypted = 1`, and `payload_mb > 50`, sorted by `sent_at ASC`.',
    hints: [
      'Connect all three conditions with `AND` in your `WHERE` clause.',
      'Finish with `ORDER BY sent_at ASC`.',
    ],
    debriefSpeakerId: 'vance',
    debriefMessage:
      'That’s the exact escape timeline! Now let’s check the Royal Treasury to see who paid for those crates.',
    evidenceTag: 'ESCAPE-TIME-03',
  },

  // ==================== CHAPTER 04: THE TRAIL OF GOLD ====================
  {
    id: 'm-04-01',
    chapterId: 'ch-04',
    orderInChapter: 1,
    code: 'Q-04.1',
    title: 'Count the Gold Coins',
    difficulty: 'easy',
    xpReward: XP_REWARDS.easy,
    sqlConcepts: ['COUNT', 'SUM'],
    storyContext:
      'Let’s count how many completed (`status = \'CLEARED\'`) gold transfers are in `transactions` and add up all the coins.',
    briefing:
      'Select `COUNT(*) AS tx_count` and `SUM(amount_credits) AS total_credits` from `transactions` where `status = \'CLEARED\'`.',
    objective: 'Count cleared transactions as `tx_count` and sum `amount_credits` as `total_credits`.',
    hints: [
      'Use `COUNT(*) AS tx_count, SUM(amount_credits) AS total_credits`.',
      'Don’t forget `WHERE status = \'CLEARED\'`.',
    ],
    debriefSpeakerId: 'marcus',
    debriefMessage:
      'That’s a lot of royal gold moving around! Let’s see which account sent the most.',
    evidenceTag: 'GOLD-TOTAL-04',
  },
  {
    id: 'm-04-02',
    chapterId: 'ch-04',
    orderInChapter: 2,
    code: 'Q-04.2',
    title: 'Group by Sender',
    difficulty: 'medium',
    xpReward: XP_REWARDS.medium,
    sqlConcepts: ['GROUP BY', 'COUNT', 'SUM'],
    storyContext:
      'Group the `transactions` table by `sender_account` to see how many bags of gold each account sent and their total coins.',
    briefing:
      'Select `sender_account`, `COUNT(*) AS transfer_count`, and `SUM(amount_credits) AS total_sent` from `transactions`, grouped by `sender_account` and ordered by `total_sent DESC`.',
    objective: 'Group `transactions` by `sender_account` and order by `total_sent DESC`.',
    hints: [
      'Add `GROUP BY sender_account` after `FROM transactions`.',
      'Sort biggest first with `ORDER BY total_sent DESC`.',
    ],
    debriefSpeakerId: 'vance',
    debriefMessage:
      '`ACC-9042` sent over 400,000 gold coins in small bags! That’s Lord Malakor’s secret fund.',
    evidenceTag: 'SENDER-GOLD-04',
  },
  {
    id: 'm-04-03',
    chapterId: 'ch-04',
    orderInChapter: 3,
    code: 'Q-04.3',
    title: 'Boss: Catch the Secret Guilds',
    difficulty: 'boss',
    xpReward: XP_REWARDS.boss,
    sqlConcepts: ['GROUP BY', 'HAVING', 'SUM', 'MAX'],
    isBoss: true,
    storyContext:
      'BOSS QUEST // Find every recipient guild that received at least 3 cleared payments (`COUNT(*) >= 3`), totaling over 100,000 coins (`SUM(amount_credits) > 100000`), where every single payment stayed under 50,000 (`MAX(amount_credits) < 50000`).',
    briefing:
      'From `transactions` where `status = \'CLEARED\'`, group by `recipient_account` and select `recipient_account`, `COUNT(*) AS payment_count`, `SUM(amount_credits) AS total_received`, and `MAX(amount_credits) AS max_single`. Use `HAVING` for the 3 rules and order by `total_received DESC`.',
    objective: 'Use `WHERE`, `GROUP BY`, and `HAVING` to find the sneaky guilds.',
    hints: [
      'Put `WHERE status = \'CLEARED\'` BEFORE `GROUP BY recipient_account`.',
      'Put `HAVING COUNT(*) >= 3 AND SUM(amount_credits) > 100000 AND MAX(amount_credits) < 50000` AFTER `GROUP BY`.',
      'Finish with `ORDER BY total_received DESC`.',
    ],
    debriefSpeakerId: 'vance',
    debriefMessage:
      'Boss defeated! `SHELL-HELIOS-01` and `SHELL-VECTRA-09` took the secret gold. Now let’s find out who runs those guilds!',
    evidenceTag: 'BOSS-GUILDS-04',
  },

  // ==================== CHAPTER 05: THE SECRET GUILD ====================
  {
    id: 'm-05-01',
    chapterId: 'ch-05',
    orderInChapter: 1,
    code: 'Q-05.1',
    title: 'Who Owns the Guild?',
    difficulty: 'medium',
    xpReward: XP_REWARDS.medium,
    sqlConcepts: ['INNER JOIN'],
    storyContext:
      'Match `shell_accounts` with `contractors` using `contractor_id` to see the real guild leaders behind the gold accounts!',
    briefing:
      'INNER JOIN `shell_accounts` and `contractors` on `contractor_id` to select `account_code`, `company_name`, `director_name`, and `total_funded`, ordered by `total_funded DESC`.',
    objective: 'INNER JOIN `shell_accounts` and `contractors` on `contractor_id`, ordered by `total_funded DESC`.',
    hints: [
      'Use `FROM shell_accounts s INNER JOIN contractors c ON s.contractor_id = c.contractor_id`.',
      'Order by `s.total_funded DESC`.',
    ],
    debriefSpeakerId: 'marcus',
    debriefMessage:
      'Deputy Scribe Rowan Hale runs Helios Relay! He works right inside the castle!',
    evidenceTag: 'GUILD-BOSS-05',
  },
  {
    id: 'm-05-02',
    chapterId: 'ch-05',
    orderInChapter: 2,
    code: 'Q-05.2',
    title: 'Who Never Left the Castle?',
    difficulty: 'medium',
    xpReward: XP_REWARDS.medium,
    sqlConcepts: ['LEFT JOIN', 'IS NULL'],
    storyContext:
      'Use `LEFT JOIN` to compare `badge_entries` with `badge_exits`. Anyone with `exit_time IS NULL` never left their post!',
    briefing:
      'LEFT JOIN `badge_entries e` with `badge_exits x` on `e.badge_id = x.badge_id`, keep rows where `x.exit_time IS NULL`, and select `e.employee_name`, `e.badge_id`, and `e.entry_sector` ordered by `e.employee_name ASC`.',
    objective: 'Find people in `badge_entries` with no matching row in `badge_exits` using `LEFT JOIN` and `IS NULL`.',
    hints: [
      'Write `FROM badge_entries e LEFT JOIN badge_exits x ON e.badge_id = x.badge_id`.',
      'Filter with `WHERE x.exit_time IS NULL ORDER BY e.employee_name ASC`.',
    ],
    debriefSpeakerId: 'vance',
    debriefMessage:
      'Sir Rowan never left Sector 2! That proves his key was copied—he is completely innocent!',
    evidenceTag: 'INNOCENT-05',
  },
  {
    id: 'm-05-03',
    chapterId: 'ch-05',
    orderInChapter: 3,
    code: 'Q-05.3',
    title: 'Connect All Three Scrolls',
    difficulty: 'hard',
    xpReward: XP_REWARDS.hard,
    sqlConcepts: ['Multi-Table JOIN'],
    storyContext:
      'Join `contractors`, `shell_accounts`, and `relay_leases` together to see who rented the secret `RELAY-09` tunnel!',
    briefing:
      'Join `contractors c`, `shell_accounts s`, and `relay_leases r`, filter for `r.relay_node = \'RELAY-09\'`, and select `c.director_name`, `c.company_name`, `s.account_code`, and `r.relay_node` ordered by `c.director_name ASC`.',
    objective: 'Join 3 tables and filter for `relay_node = \'RELAY-09\'`.',
    hints: [
      'Chain two INNER JOINs: `contractors` → `shell_accounts` (on `contractor_id`) → `relay_leases` (on `account_code`).',
      'Add `WHERE r.relay_node = \'RELAY-09\' ORDER BY c.director_name ASC`.',
    ],
    debriefSpeakerId: 'marcus',
    debriefMessage:
      'Rowan Hale rented `RELAY-09` two days before the heist! Now let’s talk to the Living Ledger.',
    evidenceTag: 'THREE-SCROLLS-05',
  },

  // ==================== CHAPTER 06: INVISIBLE INK ====================
  {
    id: 'm-06-01',
    chapterId: 'ch-06',
    orderInChapter: 1,
    code: 'Q-06.1',
    title: 'Find the Blank Signatures',
    difficulty: 'easy',
    xpReward: XP_REWARDS.easy,
    sqlConcepts: ['IS NULL', 'IS NOT NULL'],
    storyContext:
      'In `audit_events`, erased pages have a blank (`NULL`) `verified_by` column, while `checksum_hash` is still filled in.',
    briefing:
      'Select `event_id`, `policy_code`, `target_table`, and `checksum_hash` from `audit_events` where `verified_by IS NULL` AND `checksum_hash IS NOT NULL`, ordered by `event_id ASC`.',
    objective: 'Find rows where `verified_by IS NULL` and `checksum_hash IS NOT NULL`.',
    hints: [
      'In SQL, always write `IS NULL` and `IS NOT NULL` (never `= NULL`).',
      'Add `ORDER BY event_id ASC` at the end.',
    ],
    debriefSpeakerId: 'aura',
    debriefMessage:
      'FOUND THEM! SOMEONE ERASED THE `witness_registry` WITHOUT ARCHMAGE APPROVAL!',
    evidenceTag: 'NULL-INK-06',
  },
  {
    id: 'm-06-02',
    chapterId: 'ch-06',
    orderInChapter: 2,
    code: 'Q-06.2',
    title: 'Subquery: The Brave Witnesses',
    difficulty: 'medium',
    xpReward: XP_REWARDS.medium,
    sqlConcepts: ['Subquery (IN)'],
    storyContext:
      'Use a query inside a query (a subquery!) to find every villager in `archive_citizens` who spoke out (`stance = \'OPPOSED\'`) in `rezoning_testimonies`.',
    briefing:
      'Select `citizen_id`, `full_name`, and `sector` from `archive_citizens` where `citizen_id IN (SELECT citizen_id FROM rezoning_testimonies WHERE stance = \'OPPOSED\')`, ordered by `citizen_id ASC`.',
    objective: 'Use `WHERE citizen_id IN (...)` to find villagers with `stance = \'OPPOSED\'`.',
    hints: [
      'Put the inner query inside parentheses after `IN`.',
      'Don’t forget `ORDER BY citizen_id ASC`.',
    ],
    debriefSpeakerId: 'marcus',
    debriefMessage:
      'Every single erased villager was a witness against Lord Malakor!',
    evidenceTag: 'WITNESS-06',
  },
  {
    id: 'm-06-03',
    chapterId: 'ch-06',
    orderInChapter: 3,
    code: 'Q-06.3',
    title: 'Find Intact Memory Shards',
    difficulty: 'hard',
    xpReward: XP_REWARDS.hard,
    sqlConcepts: ['EXISTS'],
    storyContext:
      'Check which erased villagers (`status = \'ERASED\'`) still have an `INTACT` backup shard in `shadow_shards` using `EXISTS`.',
    briefing:
      'Select `c.citizen_id` and `c.full_name` from `archive_citizens c` where `c.status = \'ERASED\'` AND `EXISTS (SELECT 1 FROM shadow_shards s WHERE s.citizen_id = c.citizen_id AND s.shard_integrity = \'INTACT\')`, ordered by `c.citizen_id ASC`.',
    objective: 'Use `EXISTS` to find erased citizens with an `INTACT` shard in `shadow_shards`.',
    hints: [
      'Match `s.citizen_id = c.citizen_id` and `s.shard_integrity = \'INTACT\'` inside the `EXISTS (...)` query.',
      'Sort by `ORDER BY c.citizen_id ASC`.',
    ],
    debriefSpeakerId: 'vance',
    debriefMessage:
      'Wonderful! Their magic shards are safe—we can restore them once we mend our Grimoire!',
    evidenceTag: 'SHARDS-06',
  },

  // ==================== CHAPTER 07: MENDING THE GRIMOIRE ====================
  {
    id: 'm-07-01',
    chapterId: 'ch-07',
    orderInChapter: 1,
    code: 'Q-07.1',
    title: 'Restore the Missing Seal',
    difficulty: 'medium',
    xpReward: XP_REWARDS.medium,
    sqlConcepts: ['INSERT INTO', 'VALUES'],
    storyContext:
      'Hale tore out the magic seal `CHK-0243` from `evidence_checksums`. Use `INSERT INTO` to put it right back!',
    briefing:
      'Insert a row into `evidence_checksums` with `checksum_id = \'CHK-0243\'`, `vault_code = \'VAULT-C04\'`, `sha_prefix = \'9f84c2a1\'`, and `verified = 1`.',
    objective: 'INSERT `(\'CHK-0243\', \'VAULT-C04\', \'9f84c2a1\', 1)` into `evidence_checksums`.',
    hints: [
      'Syntax: `INSERT INTO evidence_checksums (checksum_id, vault_code, sha_prefix, verified) VALUES (...);`',
      'Values: `(\'CHK-0243\', \'VAULT-C04\', \'9f84c2a1\', 1)`.',
    ],
    debriefSpeakerId: 'marcus',
    debriefMessage:
      'Seal restored! Now let’s lock out the stolen castle passes.',
    evidenceTag: 'MEND-INSERT-07',
  },
  {
    id: 'm-07-02',
    chapterId: 'ch-07',
    orderInChapter: 2,
    code: 'Q-07.2',
    title: 'Cancel the Stolen Passes',
    difficulty: 'medium',
    xpReward: XP_REWARDS.medium,
    sqlConcepts: ['UPDATE', 'SET', 'WHERE'],
    storyContext:
      'Use `UPDATE` to cancel ONLY `BADGE-RH04` and `BADGE-SL884-CLONE` in `staff_clearances` without touching anyone else!',
    briefing:
      'Update `staff_clearances` setting `status = \'REVOKED\'` and `clearance_level = 0` where `badge_id IN (\'BADGE-RH04\', \'BADGE-SL884-CLONE\')`.',
    objective: 'UPDATE `staff_clearances` to revoke only `BADGE-RH04` and `BADGE-SL884-CLONE`.',
    hints: [
      'Always include a `WHERE` clause with `UPDATE` so you don’t change everyone’s pass!',
      'Write: `UPDATE staff_clearances SET status = \'REVOKED\', clearance_level = 0 WHERE badge_id IN (\'BADGE-RH04\', \'BADGE-SL884-CLONE\');`',
    ],
    debriefSpeakerId: 'vance',
    debriefMessage:
      'Both stolen passes are cancelled! Hale can’t sneak into the library anymore.',
    evidenceTag: 'MEND-UPDATE-07',
  },
  {
    id: 'm-07-03',
    chapterId: 'ch-07',
    orderInChapter: 3,
    code: 'Q-07.3',
    title: 'Erase the Fake Entries',
    difficulty: 'hard',
    xpReward: XP_REWARDS.hard,
    sqlConcepts: ['DELETE', 'Transactions'],
    storyContext:
      'Hale filled `staging_audit_log` with fake entries marked `source_flag = \'FORGED\'`. Safely delete ONLY the forged rows!',
    briefing:
      'Delete all rows from `staging_audit_log` where `source_flag = \'FORGED\'` (you can wrap it in `BEGIN TRANSACTION; ... COMMIT;`).',
    objective: 'DELETE only rows with `source_flag = \'FORGED\'` from `staging_audit_log`.',
    hints: [
      'Write: `BEGIN TRANSACTION; DELETE FROM staging_audit_log WHERE source_flag = \'FORGED\'; COMMIT;`',
      'Make sure you keep all `VERIFIED` rows!',
    ],
    debriefSpeakerId: 'marcus',
    debriefMessage:
      'The Grimoire is spotless! And look—we found the map to the Hidden Tower. Time for the Final Quest!',
    evidenceTag: 'MEND-DELETE-07',
  },

  // ==================== CHAPTER 08: THE CROWN OF AETHELGARD ====================
  {
    id: 'm-08-01',
    chapterId: 'ch-08',
    orderInChapter: 1,
    code: 'Q-08.1',
    title: 'Count Recoverable Villagers',
    difficulty: 'hard',
    xpReward: XP_REWARDS.hard,
    sqlConcepts: ['INNER JOIN', 'GROUP BY', 'COUNT'],
    storyContext:
      'Inside the Hidden Tower, join `shadow_citizens` with `mirror_shards` to count how many `INTACT` villager records we can restore per sector!',
    briefing:
      'Join `shadow_citizens c` and `mirror_shards m` on `citizen_id`, filter `m.status = \'INTACT\'`, group by `c.sector`, and select `c.sector` and `COUNT(*) AS recoverable_count` ordered by `recoverable_count DESC`.',
    objective: 'Count `INTACT` recoverable citizens per `sector`, ordered by `recoverable_count DESC`.',
    hints: [
      'Join `shadow_citizens c INNER JOIN mirror_shards m ON c.citizen_id = m.citizen_id`.',
      'Add `WHERE m.status = \'INTACT\' GROUP BY c.sector ORDER BY recoverable_count DESC`.',
    ],
    debriefSpeakerId: 'aura',
    debriefMessage:
      'MOST OF THE MISSING RECORDS BELONG TO SECTOR 4—JUST AS WE SUSPECTED!',
    evidenceTag: 'TOWER-COUNT-08',
  },
  {
    id: 'm-08-02',
    chapterId: 'ch-08',
    orderInChapter: 2,
    code: 'Q-08.2',
    title: 'Above-Average Gold Bribes',
    difficulty: 'hard',
    xpReward: XP_REWARDS.hard,
    sqlConcepts: ['INNER JOIN', 'AVG Subquery'],
    storyContext:
      'Find every plotter in `operatives` whose bribe in `conspiracy_payouts` is greater than the average bribe!',
    briefing:
      'Join `operatives o` and `conspiracy_payouts p` on `operative_id` and select `o.full_name`, `o.role_title`, and `p.amount_credits` where `p.amount_credits > (SELECT AVG(amount_credits) FROM conspiracy_payouts)`, ordered by `p.amount_credits DESC`.',
    objective: 'Find operatives paid more than `AVG(amount_credits)` using a subquery.',
    hints: [
      'Use `WHERE p.amount_credits > (SELECT AVG(amount_credits) FROM conspiracy_payouts)`.',
      'Order by `p.amount_credits DESC`.',
    ],
    debriefSpeakerId: 'vance',
    debriefMessage:
      'Lord Malakor and Rowan Hale are right at the top! One final query to win the quest!',
    evidenceTag: 'BIG-BRIBES-08',
  },
  {
    id: 'm-08-03',
    chapterId: 'ch-08',
    orderInChapter: 3,
    code: 'Q-08.BOSS',
    title: 'FINAL BOSS: Recover the Starlight Crown',
    difficulty: 'boss',
    xpReward: XP_REWARDS.boss,
    sqlConcepts: ['Multi-Table JOIN', 'GROUP BY', 'HAVING', 'SUM', 'COUNT'],
    isBoss: true,
    storyContext:
      'FINAL BOSS QUEST // Link `operatives`, `override_orders`, and `conspiracy_payouts` to prove who gave `ERASE` orders AND took over 100,000 gold coins!',
    briefing:
      'Join `operatives o`, `override_orders r`, and `conspiracy_payouts p` on `operative_id`. Filter `r.order_type = \'ERASE\'`, group by `o.operative_id, o.full_name, o.role_title`, and select `o.full_name`, `o.role_title`, `COUNT(DISTINCT r.order_id) AS erase_orders`, and `SUM(DISTINCT p.amount_credits) AS total_payout` with `HAVING SUM(DISTINCT p.amount_credits) > 100000` ordered by `total_payout DESC`.',
    objective: 'Combine 3-table JOIN, `WHERE`, `GROUP BY`, and `HAVING` to finish the quest!',
    hints: [
      'Join `operatives o`, `override_orders r` (`o.operative_id = r.operative_id`), and `conspiracy_payouts p` (`o.operative_id = p.operative_id`).',
      'Filter `WHERE r.order_type = \'ERASE\'` and `GROUP BY o.operative_id, o.full_name, o.role_title`.',
      'Select `o.full_name, o.role_title, COUNT(DISTINCT r.order_id) AS erase_orders, SUM(DISTINCT p.amount_credits) AS total_payout` with `HAVING SUM(DISTINCT p.amount_credits) > 100000 ORDER BY total_payout DESC`.',
    ],
    debriefSpeakerId: 'vance',
    debriefMessage:
      'VICTORY! You recovered the Starlight Crown and saved the Grand Library of Aethelgard! Visit the Story Map to choose your ending!',
    evidenceTag: 'STARLIGHT-CROWN-08',
  },
];

export const DAILY_CHALLENGE_POOL: MissionDefinition[] = [
  {
    id: 'daily-01',
    chapterId: 'daily',
    orderInChapter: 1,
    code: 'DAILY-A',
    title: 'Owl Post Check',
    difficulty: 'medium',
    xpReward: XP_REWARDS.dailyChallenge,
    sqlConcepts: ['WHERE', 'ORDER BY', 'LIMIT'],
    storyContext:
      'Daily Library Quest // Suspicious enchanted parcels flew over Sector 3 last night. Find the top 3 flagged deliveries!',
    briefing:
      'From `daily_relays`, select `relay_code`, `sector`, and `bytes_kb` where `flagged = 1`, ordered by `bytes_kb DESC`, limited to 3 rows.',
    objective: 'Return the top 3 flagged rows from `daily_relays` by `bytes_kb DESC`.',
    hints: [
      'Filter with `WHERE flagged = 1`.',
      'Sort with `ORDER BY bytes_kb DESC LIMIT 3`.',
    ],
    debriefSpeakerId: 'marcus',
    debriefMessage: 'Daily quest complete! Your streak is glowing and +30 QXP has been added!',
    evidenceTag: 'DAILY-OWL-A',
  },
  {
    id: 'daily-02',
    chapterId: 'daily',
    orderInChapter: 2,
    code: 'DAILY-B',
    title: 'Missing Spell Pages',
    difficulty: 'medium',
    xpReward: XP_REWARDS.dailyChallenge,
    sqlConcepts: ['GROUP BY', 'SUM', 'HAVING'],
    storyContext:
      'Daily Library Quest // Check the overnight shelf count and find every sector missing more than 500 pages.',
    briefing:
      'From `daily_parity`, group by `sector` and select `sector` and `SUM(missing_rows) AS total_missing` where `SUM(missing_rows) > 500`, ordered by `total_missing DESC`.',
    objective: 'Group `daily_parity` by `sector`, sum `missing_rows`, and filter with `HAVING SUM(missing_rows) > 500`.',
    hints: [
      'Use `GROUP BY sector` and `HAVING SUM(missing_rows) > 500`.',
      'Order by `total_missing DESC`.',
    ],
    debriefSpeakerId: 'vance',
    debriefMessage: 'Great work, Apprentice! +30 QXP awarded.',
    evidenceTag: 'DAILY-PAGES-B',
  },
  {
    id: 'daily-03',
    chapterId: 'daily',
    orderInChapter: 3,
    code: 'DAILY-C',
    title: 'Lost Gate Keys',
    difficulty: 'medium',
    xpReward: XP_REWARDS.dailyChallenge,
    sqlConcepts: ['LEFT JOIN', 'IS NULL'],
    storyContext:
      'Daily Library Quest // Match `daily_tokens` with `daily_staff` to find any magical key that has no registered owner.',
    briefing:
      'LEFT JOIN `daily_tokens t` with `daily_staff s` on `t.staff_id = s.staff_id` and return `t.token_code` and `t.last_terminal` where `s.staff_id IS NULL`, ordered by `t.token_code ASC`.',
    objective: 'Find keys in `daily_tokens` with no matching owner in `daily_staff`.',
    hints: [
      'Use `LEFT JOIN daily_staff s ON t.staff_id = s.staff_id`.',
      'Filter with `WHERE s.staff_id IS NULL ORDER BY t.token_code ASC`.',
    ],
    debriefSpeakerId: 'kira',
    debriefMessage: 'Lost keys found and locked away! +30 QXP earned.',
    evidenceTag: 'DAILY-KEYS-C',
  },
];

export function getMissionById(id: string): MissionDefinition | undefined {
  return MISSIONS.find((m) => m.id === id) ?? DAILY_CHALLENGE_POOL.find((m) => m.id === id);
}

export function getDailyChallengeForDate(dateKey: string): MissionDefinition {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return DAILY_CHALLENGE_POOL[hash % DAILY_CHALLENGE_POOL.length];
}
