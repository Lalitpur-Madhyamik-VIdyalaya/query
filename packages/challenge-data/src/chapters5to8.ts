import type { MissionDataset } from '@query/shared-types';

export const DATASETS_CH5_TO_CH8: Record<string, MissionDataset> = {
  // ==================== CHAPTER 05 ====================
  'm-05-01': {
    missionId: 'm-05-01',
    databaseName: 'bureau_correlation_core.db',
    starterSql: '-- OP-05.1: INNER JOIN shell_accounts with contractors\nSELECT ',
    solutionSql:
      'SELECT s.account_code, c.company_name, c.director_name, s.total_funded FROM shell_accounts s INNER JOIN contractors c ON s.contractor_id = c.contractor_id ORDER BY s.total_funded DESC;',
    orderMatters: true,
    requiredColumns: ['account_code', 'company_name', 'director_name', 'total_funded'],
    expectedKeywords: ['JOIN'],
    setupSql: `
      CREATE TABLE contractors (
        contractor_id INTEGER PRIMARY KEY,
        company_name TEXT NOT NULL,
        director_name TEXT NOT NULL,
        registered_sector TEXT NOT NULL
      );
      CREATE TABLE shell_accounts (
        account_code TEXT PRIMARY KEY,
        contractor_id INTEGER NOT NULL,
        total_funded INTEGER NOT NULL,
        FOREIGN KEY (contractor_id) REFERENCES contractors(contractor_id)
      );
      INSERT INTO contractors VALUES
        (1, 'Helios Relay Ltd', 'Rowan Hale', 'Sector 7'),
        (2, 'Vectra Logistics', 'Tarek Venn', 'Sector 4'),
        (3, 'Neoterra GridWorks', 'Mei-Ling Zhou', 'Sector 1');
      INSERT INTO shell_accounts VALUES
        ('SHELL-HELIOS-01', 1, 194000),
        ('SHELL-VECTRA-09', 2, 135000),
        ('CIVIC-GRID-01', 3, 120000);
    `,
    tables: [
      {
        name: 'contractors',
        description: 'Registered corporate contractors and beneficial directors.',
        columns: [
          { name: 'contractor_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'company_name', type: 'TEXT' },
          { name: 'director_name', type: 'TEXT' },
          { name: 'registered_sector', type: 'TEXT' },
        ],
      },
      {
        name: 'shell_accounts',
        description: 'Financial accounts linked to corporate contractors.',
        columns: [
          { name: 'account_code', type: 'TEXT', isPrimaryKey: true },
          { name: 'contractor_id', type: 'INTEGER', isForeignKey: true, references: 'contractors.contractor_id' },
          { name: 'total_funded', type: 'INTEGER' },
        ],
      },
    ],
  },

  'm-05-02': {
    missionId: 'm-05-02',
    databaseName: 'archive_badge_roster.db',
    starterSql: '-- OP-05.2: LEFT JOIN badge_entries with badge_exits to find missing exits\nSELECT ',
    solutionSql:
      'SELECT e.employee_name, e.badge_id, e.entry_sector FROM badge_entries e LEFT JOIN badge_exits x ON e.badge_id = x.badge_id WHERE x.exit_time IS NULL ORDER BY e.employee_name ASC;',
    orderMatters: true,
    requiredColumns: ['employee_name', 'badge_id', 'entry_sector'],
    expectedKeywords: ['LEFT JOIN', 'IS NULL'],
    setupSql: `
      CREATE TABLE badge_entries (
        badge_id TEXT PRIMARY KEY,
        employee_name TEXT NOT NULL,
        entry_sector TEXT NOT NULL,
        entry_time TEXT NOT NULL
      );
      CREATE TABLE badge_exits (
        exit_id INTEGER PRIMARY KEY,
        badge_id TEXT NOT NULL,
        exit_time TEXT NOT NULL,
        FOREIGN KEY (badge_id) REFERENCES badge_entries(badge_id)
      );
      INSERT INTO badge_entries VALUES
        ('BDG-SL884', 'Dr. Soren Lindqvist', 'Sector 2', '22:00:14'),
        ('BDG-RH004', 'Rowan Hale', 'Sector 1', '23:15:02'),
        ('BDG-DM204', 'Devon Morales', 'Sector 1', '21:45:00'),
        ('BDG-PN311', 'Priya Nair', 'Sector 2', '22:30:11'),
        ('BDG-TV019', 'Tarek Venn', 'Sector 7', '01:50:44');
      INSERT INTO badge_exits VALUES
        (1, 'BDG-DM204', '03:10:00'),
        (2, 'BDG-PN311', '03:05:22'),
        (3, 'BDG-RH004', '02:55:19');
    `,
    tables: [
      {
        name: 'badge_entries',
        description: 'Physical badge check-ins recorded at Archive gates.',
        columns: [
          { name: 'badge_id', type: 'TEXT', isPrimaryKey: true },
          { name: 'employee_name', type: 'TEXT' },
          { name: 'entry_sector', type: 'TEXT' },
          { name: 'entry_time', type: 'TEXT' },
        ],
      },
      {
        name: 'badge_exits',
        description: 'Physical badge check-outs recorded at Archive gates.',
        columns: [
          { name: 'exit_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'badge_id', type: 'TEXT', isForeignKey: true, references: 'badge_entries.badge_id' },
          { name: 'exit_time', type: 'TEXT' },
        ],
      },
    ],
  },

  'm-05-03': {
    missionId: 'm-05-03',
    databaseName: 'conspiracy_graph.db',
    starterSql: "-- OP-05.3: Join contractors, shell_accounts, and relay_leases for RELAY-09\nSELECT ",
    solutionSql:
      "SELECT c.director_name, c.company_name, s.account_code, r.relay_node FROM contractors c INNER JOIN shell_accounts s ON c.contractor_id = s.contractor_id INNER JOIN relay_leases r ON s.account_code = r.account_code WHERE r.relay_node = 'RELAY-09' ORDER BY c.director_name ASC;",
    orderMatters: true,
    requiredColumns: ['director_name', 'company_name', 'account_code', 'relay_node'],
    expectedKeywords: ['JOIN', 'WHERE'],
    setupSql: `
      CREATE TABLE contractors (
        contractor_id INTEGER PRIMARY KEY,
        company_name TEXT NOT NULL,
        director_name TEXT NOT NULL
      );
      CREATE TABLE shell_accounts (
        account_code TEXT PRIMARY KEY,
        contractor_id INTEGER NOT NULL,
        FOREIGN KEY (contractor_id) REFERENCES contractors(contractor_id)
      );
      CREATE TABLE relay_leases (
        lease_id INTEGER PRIMARY KEY,
        account_code TEXT NOT NULL,
        relay_node TEXT NOT NULL,
        lease_start TEXT NOT NULL,
        FOREIGN KEY (account_code) REFERENCES shell_accounts(account_code)
      );
      INSERT INTO contractors VALUES
        (1, 'Helios Relay Ltd', 'Rowan Hale'),
        (2, 'Vectra Logistics', 'Tarek Venn'),
        (3, 'Neoterra GridWorks', 'Mei-Ling Zhou');
      INSERT INTO shell_accounts VALUES
        ('SHELL-HELIOS-01', 1),
        ('SHELL-VECTRA-09', 2),
        ('CIVIC-GRID-01', 3);
      INSERT INTO relay_leases VALUES
        (10, 'SHELL-HELIOS-01', 'RELAY-09', '2042-10-12'),
        (11, 'SHELL-VECTRA-09', 'RELAY-09', '2042-10-12'),
        (12, 'CIVIC-GRID-01', 'RELAY-01', '2042-09-01');
    `,
    tables: [
      {
        name: 'contractors',
        description: 'Corporate contractors.',
        columns: [
          { name: 'contractor_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'company_name', type: 'TEXT' },
          { name: 'director_name', type: 'TEXT' },
        ],
      },
      {
        name: 'shell_accounts',
        description: 'Contractor bank accounts.',
        columns: [
          { name: 'account_code', type: 'TEXT', isPrimaryKey: true },
          { name: 'contractor_id', type: 'INTEGER', isForeignKey: true, references: 'contractors.contractor_id' },
        ],
      },
      {
        name: 'relay_leases',
        description: 'Active private relay leases.',
        columns: [
          { name: 'lease_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'account_code', type: 'TEXT', isForeignKey: true, references: 'shell_accounts.account_code' },
          { name: 'relay_node', type: 'TEXT' },
          { name: 'lease_start', type: 'TEXT' },
        ],
      },
    ],
  },

  // ==================== CHAPTER 06 ====================
  'm-06-01': {
    missionId: 'm-06-01',
    databaseName: 'aura9_kernel_dump.db',
    starterSql: '-- OP-06.1: Find tampered audit_events (verified_by IS NULL AND checksum_hash IS NOT NULL)\nSELECT ',
    solutionSql:
      'SELECT event_id, policy_code, target_table, checksum_hash FROM audit_events WHERE verified_by IS NULL AND checksum_hash IS NOT NULL ORDER BY event_id ASC;',
    orderMatters: true,
    requiredColumns: ['event_id', 'policy_code', 'target_table', 'checksum_hash'],
    expectedKeywords: ['IS NULL', 'IS NOT NULL'],
    setupSql: `
      CREATE TABLE audit_events (
        event_id INTEGER PRIMARY KEY,
        policy_code TEXT NOT NULL,
        target_table TEXT NOT NULL,
        verified_by TEXT,
        checksum_hash TEXT
      );
      INSERT INTO audit_events VALUES
        (1, 'POL-102', 'transit_logs', 'AURA-QUORUM', 'aa12bc09'),
        (2, 'POL-991', 'witness_registry', NULL, '9f84c2a1'),
        (3, 'POL-104', 'civic_tax', 'AURA-QUORUM', '77de11f0'),
        (4, 'POL-991', 'rezoning_docket', NULL, '3b90e4c8'),
        (5, 'POL-200', 'temp_cache', NULL, NULL);
    `,
    tables: [
      {
        name: 'audit_events',
        description: 'AURA-9 kernel retention execution logs.',
        columns: [
          { name: 'event_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'policy_code', type: 'TEXT' },
          { name: 'target_table', type: 'TEXT' },
          { name: 'verified_by', type: 'TEXT', description: 'NULL indicates missing quorum approval' },
          { name: 'checksum_hash', type: 'TEXT' },
        ],
      },
    ],
  },

  'm-06-02': {
    missionId: 'm-06-02',
    databaseName: 'aura9_witness_mirror.db',
    starterSql: "-- OP-06.2: Use a subquery to find citizens who OPPOSED the Sector-4 Rezoning\nSELECT ",
    solutionSql:
      "SELECT citizen_id, full_name, sector FROM archive_citizens WHERE citizen_id IN (SELECT citizen_id FROM rezoning_testimonies WHERE stance = 'OPPOSED') ORDER BY citizen_id ASC;",
    orderMatters: true,
    requiredColumns: ['citizen_id', 'full_name', 'sector'],
    expectedKeywords: ['IN', 'SELECT'],
    setupSql: `
      CREATE TABLE archive_citizens (
        citizen_id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        sector TEXT NOT NULL,
        status TEXT NOT NULL
      );
      CREATE TABLE rezoning_testimonies (
        testimony_id INTEGER PRIMARY KEY,
        citizen_id TEXT NOT NULL,
        stance TEXT NOT NULL,
        filed_year INTEGER NOT NULL
      );
      INSERT INTO archive_citizens VALUES
        ('CTZ-401', 'Elena Rostova', 'Sector 4', 'ERASED'),
        ('CTZ-402', 'Omar Farooq', 'Sector 4', 'ERASED'),
        ('CTZ-403', 'Hana Yoshida', 'Sector 2', 'ACTIVE'),
        ('CTZ-404', 'Darius Cole', 'Sector 4', 'ERASED'),
        ('CTZ-405', 'Sonia Patel', 'Sector 1', 'ACTIVE');
      INSERT INTO rezoning_testimonies VALUES
        (1, 'CTZ-401', 'OPPOSED', 2039),
        (2, 'CTZ-402', 'OPPOSED', 2039),
        (3, 'CTZ-403', 'SUPPORT', 2039),
        (4, 'CTZ-404', 'OPPOSED', 2039);
    `,
    tables: [
      {
        name: 'archive_citizens',
        description: 'Recovered citizen metadata from AURA-9 shadow indices.',
        columns: [
          { name: 'citizen_id', type: 'TEXT', isPrimaryKey: true },
          { name: 'full_name', type: 'TEXT' },
          { name: 'sector', type: 'TEXT' },
          { name: 'status', type: 'TEXT' },
        ],
      },
      {
        name: 'rezoning_testimonies',
        description: 'Public hearing records from the 2039 Sector-4 Rezoning Inquiry.',
        columns: [
          { name: 'testimony_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'citizen_id', type: 'TEXT', isForeignKey: true, references: 'archive_citizens.citizen_id' },
          { name: 'stance', type: 'TEXT' },
          { name: 'filed_year', type: 'INTEGER' },
        ],
      },
    ],
  },

  'm-06-03': {
    missionId: 'm-06-03',
    databaseName: 'aura9_shards.db',
    starterSql: "-- OP-06.3: Use EXISTS to find ERASED citizens with INTACT shadow_shards\nSELECT ",
    solutionSql:
      "SELECT c.citizen_id, c.full_name FROM archive_citizens c WHERE c.status = 'ERASED' AND EXISTS (SELECT 1 FROM shadow_shards s WHERE s.citizen_id = c.citizen_id AND s.shard_integrity = 'INTACT') ORDER BY c.citizen_id ASC;",
    orderMatters: true,
    requiredColumns: ['citizen_id', 'full_name'],
    expectedKeywords: ['EXISTS'],
    setupSql: `
      CREATE TABLE archive_citizens (
        citizen_id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        status TEXT NOT NULL
      );
      CREATE TABLE shadow_shards (
        shard_id INTEGER PRIMARY KEY,
        citizen_id TEXT NOT NULL,
        shard_integrity TEXT NOT NULL
      );
      INSERT INTO archive_citizens VALUES
        ('CTZ-401', 'Elena Rostova', 'ERASED'),
        ('CTZ-402', 'Omar Farooq', 'ERASED'),
        ('CTZ-403', 'Hana Yoshida', 'ACTIVE'),
        ('CTZ-404', 'Darius Cole', 'ERASED');
      INSERT INTO shadow_shards VALUES
        (10, 'CTZ-401', 'INTACT'),
        (11, 'CTZ-402', 'CORRUPTED'),
        (12, 'CTZ-403', 'INTACT'),
        (13, 'CTZ-404', 'INTACT');
    `,
    tables: [
      {
        name: 'archive_citizens',
        description: 'Citizen status index.',
        columns: [
          { name: 'citizen_id', type: 'TEXT', isPrimaryKey: true },
          { name: 'full_name', type: 'TEXT' },
          { name: 'status', type: 'TEXT' },
        ],
      },
      {
        name: 'shadow_shards',
        description: 'Cold-storage parity shards tracked by AURA-9.',
        columns: [
          { name: 'shard_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'citizen_id', type: 'TEXT', isForeignKey: true, references: 'archive_citizens.citizen_id' },
          { name: 'shard_integrity', type: 'TEXT' },
        ],
      },
    ],
  },

  // ==================== CHAPTER 07 (DML) ====================
  'm-07-01': {
    missionId: 'm-07-01',
    databaseName: 'containment_vault.db',
    starterSql: "-- OP-07.1: INSERT the missing anchor checksum row CHK-0243\nINSERT INTO evidence_checksums ",
    solutionSql:
      "INSERT INTO evidence_checksums (checksum_id, vault_code, sha_prefix, verified) VALUES ('CHK-0243', 'VAULT-C04', '9f84c2a1', 1);",
    verifySql: 'SELECT checksum_id, vault_code, sha_prefix, verified FROM evidence_checksums ORDER BY checksum_id ASC;',
    orderMatters: true,
    expectedKeywords: ['INSERT'],
    setupSql: `
      CREATE TABLE evidence_checksums (
        checksum_id TEXT PRIMARY KEY,
        vault_code TEXT NOT NULL,
        sha_prefix TEXT NOT NULL,
        verified INTEGER NOT NULL
      );
      INSERT INTO evidence_checksums VALUES
        ('CHK-0241', 'VAULT-A01', '4a11c09e', 1),
        ('CHK-0242', 'VAULT-B02', '8c22d14b', 1);
    `,
    tables: [
      {
        name: 'evidence_checksums',
        description: 'Cryptographic chain-of-custody manifest for DATA BUREAU.',
        columns: [
          { name: 'checksum_id', type: 'TEXT', isPrimaryKey: true },
          { name: 'vault_code', type: 'TEXT' },
          { name: 'sha_prefix', type: 'TEXT' },
          { name: 'verified', type: 'INTEGER' },
        ],
      },
    ],
  },

  'm-07-02': {
    missionId: 'm-07-02',
    databaseName: 'containment_vault.db',
    starterSql: "-- OP-07.2: Revoke ONLY BADGE-RH04 and BADGE-SL884-CLONE\nUPDATE staff_clearances ",
    solutionSql:
      "UPDATE staff_clearances SET status = 'REVOKED', clearance_level = 0 WHERE badge_id IN ('BADGE-RH04', 'BADGE-SL884-CLONE');",
    verifySql: 'SELECT badge_id, holder_name, clearance_level, status FROM staff_clearances ORDER BY badge_id ASC;',
    orderMatters: true,
    expectedKeywords: ['UPDATE', 'WHERE'],
    setupSql: `
      CREATE TABLE staff_clearances (
        badge_id TEXT PRIMARY KEY,
        holder_name TEXT NOT NULL,
        clearance_level INTEGER NOT NULL,
        status TEXT NOT NULL
      );
      INSERT INTO staff_clearances VALUES
        ('BADGE-EV01', 'Director Elena Vance', 9, 'ACTIVE'),
        ('BADGE-MC07', 'Marcus Chen', 7, 'ACTIVE'),
        ('BADGE-RH04', 'Rowan Hale', 7, 'ACTIVE'),
        ('BADGE-SL884-CLONE', 'Unknown (Cloned SL-884)', 8, 'ACTIVE');
    `,
    tables: [
      {
        name: 'staff_clearances',
        description: 'Active Archive and Bureau security clearances.',
        columns: [
          { name: 'badge_id', type: 'TEXT', isPrimaryKey: true },
          { name: 'holder_name', type: 'TEXT' },
          { name: 'clearance_level', type: 'INTEGER' },
          { name: 'status', type: 'TEXT' },
        ],
      },
    ],
  },

  'm-07-03': {
    missionId: 'm-07-03',
    databaseName: 'containment_vault.db',
    starterSql: "-- OP-07.3: Safely DELETE only FORGED rows inside a transaction\nBEGIN TRANSACTION;\nDELETE FROM staging_audit_log ",
    solutionSql: "BEGIN TRANSACTION; DELETE FROM staging_audit_log WHERE source_flag = 'FORGED'; COMMIT;",
    verifySql: 'SELECT log_id, entry_code, source_flag FROM staging_audit_log ORDER BY log_id ASC;',
    orderMatters: true,
    expectedKeywords: ['DELETE', 'WHERE'],
    setupSql: `
      CREATE TABLE staging_audit_log (
        log_id INTEGER PRIMARY KEY,
        entry_code TEXT NOT NULL,
        payload_note TEXT NOT NULL,
        source_flag TEXT NOT NULL
      );
      INSERT INTO staging_audit_log VALUES
        (1, 'AUD-01', 'Vault C-04 drop detected', 'VERIFIED'),
        (2, 'AUD-02', 'Hale off-duty alibi injection', 'FORGED'),
        (3, 'AUD-03', 'RELAY-09 burst 480MB', 'VERIFIED'),
        (4, 'AUD-04', 'Fake hardware fault report', 'FORGED'),
        (5, 'AUD-05', 'Sector-7 Shadow Mirror pointer', 'VERIFIED');
    `,
    tables: [
      {
        name: 'staging_audit_log',
        description: 'Evidentiary staging log polluted by Rowan Hale’s dead-man script.',
        columns: [
          { name: 'log_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'entry_code', type: 'TEXT' },
          { name: 'payload_note', type: 'TEXT' },
          { name: 'source_flag', type: 'TEXT' },
        ],
      },
    ],
  },

  // ==================== CHAPTER 08 ====================
  'm-08-01': {
    missionId: 'm-08-01',
    databaseName: 'sector7_shadow_mirror.db',
    starterSql: "-- OP-08.1: Count INTACT recoverable citizens per sector\nSELECT ",
    solutionSql:
      "SELECT c.sector, COUNT(*) AS recoverable_count FROM shadow_citizens c INNER JOIN mirror_shards m ON c.citizen_id = m.citizen_id WHERE m.status = 'INTACT' GROUP BY c.sector ORDER BY recoverable_count DESC;",
    orderMatters: true,
    requiredColumns: ['sector', 'recoverable_count'],
    expectedKeywords: ['JOIN', 'GROUP BY', 'COUNT'],
    setupSql: `
      CREATE TABLE shadow_citizens (
        citizen_id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        sector TEXT NOT NULL
      );
      CREATE TABLE mirror_shards (
        shard_id INTEGER PRIMARY KEY,
        citizen_id TEXT NOT NULL,
        status TEXT NOT NULL,
        FOREIGN KEY (citizen_id) REFERENCES shadow_citizens(citizen_id)
      );
      INSERT INTO shadow_citizens VALUES
        ('CTZ-401', 'Elena Rostova', 'Sector 4'),
        ('CTZ-402', 'Omar Farooq', 'Sector 4'),
        ('CTZ-404', 'Darius Cole', 'Sector 4'),
        ('CTZ-409', 'Mei-Hua Chen', 'Sector 4'),
        ('CTZ-210', 'Lucas Meyer', 'Sector 2'),
        ('CTZ-211', 'Aisha Diallo', 'Sector 2'),
        ('CTZ-505', 'Viktor Novak', 'Sector 5');
      INSERT INTO mirror_shards VALUES
        (1, 'CTZ-401', 'INTACT'),
        (2, 'CTZ-402', 'INTACT'),
        (3, 'CTZ-404', 'INTACT'),
        (4, 'CTZ-409', 'INTACT'),
        (5, 'CTZ-210', 'INTACT'),
        (6, 'CTZ-211', 'CORRUPTED'),
        (7, 'CTZ-505', 'INTACT');
    `,
    tables: [
      {
        name: 'shadow_citizens',
        description: 'Vanished citizen records located on the Sector-7 Shadow Mirror.',
        columns: [
          { name: 'citizen_id', type: 'TEXT', isPrimaryKey: true },
          { name: 'full_name', type: 'TEXT' },
          { name: 'sector', type: 'TEXT' },
        ],
      },
      {
        name: 'mirror_shards',
        description: 'Integrity status of each citizen’s mirror shard.',
        columns: [
          { name: 'shard_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'citizen_id', type: 'TEXT', isForeignKey: true, references: 'shadow_citizens.citizen_id' },
          { name: 'status', type: 'TEXT' },
        ],
      },
    ],
  },

  'm-08-02': {
    missionId: 'm-08-02',
    databaseName: 'sector7_shadow_mirror.db',
    starterSql: '-- OP-08.2: Find operatives paid above the average conspiracy payout\nSELECT ',
    solutionSql:
      'SELECT o.full_name, o.role_title, p.amount_credits FROM operatives o INNER JOIN conspiracy_payouts p ON o.operative_id = p.operative_id WHERE p.amount_credits > (SELECT AVG(amount_credits) FROM conspiracy_payouts) ORDER BY p.amount_credits DESC;',
    orderMatters: true,
    requiredColumns: ['full_name', 'role_title', 'amount_credits'],
    expectedKeywords: ['JOIN', 'AVG'],
    setupSql: `
      CREATE TABLE operatives (
        operative_id INTEGER PRIMARY KEY,
        full_name TEXT NOT NULL,
        role_title TEXT NOT NULL
      );
      CREATE TABLE conspiracy_payouts (
        payout_id INTEGER PRIMARY KEY,
        operative_id INTEGER NOT NULL,
        amount_credits INTEGER NOT NULL,
        FOREIGN KEY (operative_id) REFERENCES operatives(operative_id)
      );
      INSERT INTO operatives VALUES
        (1, 'Councilor Henrik Voss', 'Senate Oversight Chair'),
        (2, 'Rowan Hale', 'Deputy Archivist'),
        (3, 'Tarek Venn', 'Logistics Broker'),
        (4, 'Kaelen Ward', 'Relay Technician'),
        (5, 'Nora Bell', 'Shell Registrar');
      INSERT INTO conspiracy_payouts VALUES
        (101, 1, 220000),
        (102, 2, 165000),
        (103, 3, 125000),
        (104, 4, 35000),
        (105, 5, 25000);
    `,
    tables: [
      {
        name: 'operatives',
        description: 'Identified individuals linked to Project Glasshouse.',
        columns: [
          { name: 'operative_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'full_name', type: 'TEXT' },
          { name: 'role_title', type: 'TEXT' },
        ],
      },
      {
        name: 'conspiracy_payouts',
        description: 'Disbursements verified from the Sector-7 shadow ledger.',
        columns: [
          { name: 'payout_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'operative_id', type: 'INTEGER', isForeignKey: true, references: 'operatives.operative_id' },
          { name: 'amount_credits', type: 'INTEGER' },
        ],
      },
    ],
  },

  'm-08-03': {
    missionId: 'm-08-03',
    databaseName: 'lost_database_master.db',
    starterSql: "-- FINAL BOSS: Assemble the master indictment for ERASE operatives with > 100,000 total payout\nSELECT ",
    solutionSql:
      "SELECT o.full_name, o.role_title, COUNT(DISTINCT r.order_id) AS erase_orders, SUM(DISTINCT p.amount_credits) AS total_payout FROM operatives o INNER JOIN override_orders r ON o.operative_id = r.operative_id INNER JOIN conspiracy_payouts p ON o.operative_id = p.operative_id WHERE r.order_type = 'ERASE' GROUP BY o.operative_id, o.full_name, o.role_title HAVING SUM(DISTINCT p.amount_credits) > 100000 ORDER BY total_payout DESC;",
    orderMatters: true,
    requiredColumns: ['full_name', 'role_title', 'erase_orders', 'total_payout'],
    expectedKeywords: ['JOIN', 'GROUP BY', 'HAVING'],
    setupSql: `
      CREATE TABLE operatives (
        operative_id INTEGER PRIMARY KEY,
        full_name TEXT NOT NULL,
        role_title TEXT NOT NULL
      );
      CREATE TABLE override_orders (
        order_id INTEGER PRIMARY KEY,
        operative_id INTEGER NOT NULL,
        order_type TEXT NOT NULL,
        issued_at TEXT NOT NULL,
        FOREIGN KEY (operative_id) REFERENCES operatives(operative_id)
      );
      CREATE TABLE conspiracy_payouts (
        payout_id INTEGER PRIMARY KEY,
        operative_id INTEGER NOT NULL,
        amount_credits INTEGER NOT NULL,
        FOREIGN KEY (operative_id) REFERENCES operatives(operative_id)
      );
      INSERT INTO operatives VALUES
        (1, 'Councilor Henrik Voss', 'Senate Oversight Chair'),
        (2, 'Rowan Hale', 'Deputy Archivist'),
        (3, 'Tarek Venn', 'Logistics Broker'),
        (4, 'Kaelen Ward', 'Relay Technician');
      INSERT INTO override_orders VALUES
        (501, 1, 'ERASE', '02:41:02'),
        (502, 1, 'SUPPRESS', '02:42:52'),
        (503, 2, 'ERASE', '02:41:09'),
        (504, 2, 'ERASE', '02:43:11'),
        (505, 3, 'ROUTE', '02:41:12'),
        (506, 4, 'ERASE', '02:43:00');
      INSERT INTO conspiracy_payouts VALUES
        (101, 1, 140000),
        (102, 1, 80000),
        (103, 2, 110000),
        (104, 2, 55000),
        (105, 3, 125000),
        (106, 4, 35000);
    `,
    tables: [
      {
        name: 'operatives',
        description: 'Suspects in the 02:43 AM Central Archive conspiracy.',
        columns: [
          { name: 'operative_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'full_name', type: 'TEXT' },
          { name: 'role_title', type: 'TEXT' },
        ],
      },
      {
        name: 'override_orders',
        description: 'Cryptographically signed kernel commands executed during the breach.',
        columns: [
          { name: 'order_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'operative_id', type: 'INTEGER', isForeignKey: true, references: 'operatives.operative_id' },
          { name: 'order_type', type: 'TEXT' },
          { name: 'issued_at', type: 'TEXT' },
        ],
      },
      {
        name: 'conspiracy_payouts',
        description: 'Verified payouts linked to each operative.',
        columns: [
          { name: 'payout_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'operative_id', type: 'INTEGER', isForeignKey: true, references: 'operatives.operative_id' },
          { name: 'amount_credits', type: 'INTEGER' },
        ],
      },
    ],
  },
};
