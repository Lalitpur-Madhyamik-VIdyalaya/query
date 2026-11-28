import type { MissionDataset } from '@query/shared-types';

export const DATASETS_CH1_TO_CH4: Record<string, MissionDataset> = {
  // ==================== CHAPTER 01 ====================
  'm-01-01': {
    missionId: 'm-01-01',
    databaseName: 'neoterra_sector1_mirror.db',
    starterSql: '-- OP-01.1: Inspect all vault partitions in Sector 1\nSELECT ',
    solutionSql: 'SELECT * FROM vault_partitions;',
    orderMatters: false,
    expectedKeywords: ['SELECT', 'FROM', 'vault_partitions'],
    setupSql: `
      CREATE TABLE vault_partitions (
        vault_code TEXT PRIMARY KEY,
        sector TEXT NOT NULL,
        record_type TEXT NOT NULL,
        baseline_rows INTEGER NOT NULL,
        current_rows INTEGER NOT NULL,
        status TEXT NOT NULL
      );
      INSERT INTO vault_partitions VALUES
        ('VAULT-A01', 'Sector 1', 'Civic Registry', 18400, 18400, 'ONLINE'),
        ('VAULT-B02', 'Sector 2', 'Transit Logs', 9250, 9250, 'ONLINE'),
        ('VAULT-C04', 'Sector 4', 'Citizen Archives', 14820, 0, 'ONLINE'),
        ('VAULT-D05', 'Sector 5', 'Municipal Ledger', 6310, 6310, 'ONLINE'),
        ('VAULT-E07', 'Sector 7', 'Maintenance Coldstore', 2140, 2140, 'LOCKED');
    `,
    tables: [
      {
        name: 'vault_partitions',
        description: 'Snapshot of Neoterra Central Archive vault partitions taken at 03:00 AM.',
        columns: [
          { name: 'vault_code', type: 'TEXT', isPrimaryKey: true, description: 'Unique vault identifier' },
          { name: 'sector', type: 'TEXT', description: 'City sector assigned to vault' },
          { name: 'record_type', type: 'TEXT', description: 'Category of stored records' },
          { name: 'baseline_rows', type: 'INTEGER', description: 'Row count at 02:42 AM' },
          { name: 'current_rows', type: 'INTEGER', description: 'Row count at 02:44 AM' },
          { name: 'status', type: 'TEXT', description: 'Reported telemetry status' },
        ],
      },
    ],
  },

  'm-01-02': {
    missionId: 'm-01-02',
    databaseName: 'neoterra_citizens_mirror.db',
    starterSql: '-- OP-01.2: Extract citizen_id, full_name, and sector\nSELECT ',
    solutionSql: 'SELECT citizen_id, full_name, sector FROM citizens;',
    orderMatters: false,
    requiredColumns: ['citizen_id', 'full_name', 'sector'],
    expectedKeywords: ['SELECT', 'citizens'],
    setupSql: `
      CREATE TABLE citizens (
        citizen_id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        sector TEXT NOT NULL,
        birth_year INTEGER NOT NULL,
        biometric_hash TEXT NOT NULL,
        status TEXT NOT NULL
      );
      INSERT INTO citizens VALUES
        ('CTZ-1001', 'Amina Okafor', 'Sector 1', 2011, 'bh_9920a1', 'ACTIVE'),
        ('CTZ-1002', 'Liam Gallagher-Park', 'Sector 2', 2008, 'bh_4418c9', 'ACTIVE'),
        ('CTZ-1003', 'Nadia Al-Mansoor', 'Sector 1', 2014, 'bh_7731f2', 'ACTIVE'),
        ('CTZ-1004', 'Kenji Takahashi', 'Sector 3', 2005, 'bh_1182d4', 'ACTIVE'),
        ('CTZ-1005', 'Clara Lindholm', 'Sector 5', 2012, 'bh_6509e7', 'ACTIVE'),
        ('CTZ-1006', 'Mateo Silva', 'Sector 2', 2009, 'bh_3104b8', 'ACTIVE');
    `,
    tables: [
      {
        name: 'citizens',
        description: 'Surviving sample of Neoterra citizen registry records.',
        columns: [
          { name: 'citizen_id', type: 'TEXT', isPrimaryKey: true },
          { name: 'full_name', type: 'TEXT' },
          { name: 'sector', type: 'TEXT' },
          { name: 'birth_year', type: 'INTEGER' },
          { name: 'biometric_hash', type: 'TEXT' },
          { name: 'status', type: 'TEXT' },
        ],
      },
    ],
  },

  'm-01-03': {
    missionId: 'm-01-03',
    databaseName: 'neoterra_telemetry_mirror.db',
    starterSql: '-- OP-01.3: Pull alert_code, vault_code, and logged_at from system_alerts\nSELECT ',
    solutionSql: 'SELECT alert_code, vault_code, logged_at FROM system_alerts;',
    orderMatters: false,
    requiredColumns: ['alert_code', 'vault_code', 'logged_at'],
    expectedKeywords: ['SELECT', 'system_alerts'],
    setupSql: `
      CREATE TABLE system_alerts (
        alert_id INTEGER PRIMARY KEY,
        alert_code TEXT NOT NULL,
        vault_code TEXT NOT NULL,
        severity TEXT NOT NULL,
        logged_at TEXT NOT NULL,
        note TEXT NOT NULL
      );
      INSERT INTO system_alerts VALUES
        (1, 'ALT-0210-COMPACT', 'VAULT-A01', 'INFO', '2042-10-14 02:10:00', 'Scheduled index compaction complete'),
        (2, 'ALT-0238-AUTH', 'VAULT-E07', 'WARN', '2042-10-14 02:38:14', 'Unscheduled maintenance terminal login'),
        (3, 'ALT-0242-SUPPRESS', 'VAULT-C04', 'CRITICAL', '2042-10-14 02:42:52', 'Telemetry alert daemon silenced'),
        (4, 'ALT-0243-PARITY', 'VAULT-C04', 'CRITICAL', '2042-10-14 02:43:11', 'Row parity dropped to 0'),
        (5, 'ALT-0245-LOCK', 'VAULT-E07', 'INFO', '2042-10-14 02:45:03', 'Coldstore vault sealed');
    `,
    tables: [
      {
        name: 'system_alerts',
        description: 'Archive telemetry alerts recorded during the 02:00 AM window.',
        columns: [
          { name: 'alert_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'alert_code', type: 'TEXT' },
          { name: 'vault_code', type: 'TEXT' },
          { name: 'severity', type: 'TEXT' },
          { name: 'logged_at', type: 'TEXT' },
          { name: 'note', type: 'TEXT' },
        ],
      },
    ],
  },

  // ==================== CHAPTER 02 ====================
  'm-02-01': {
    missionId: 'm-02-01',
    databaseName: 'archive_security_b2.db',
    starterSql: '-- OP-02.1: Filter access_logs for clearance_level >= 7\nSELECT ',
    solutionSql:
      'SELECT log_id, employee_name, terminal_id, clearance_level FROM access_logs WHERE clearance_level >= 7;',
    orderMatters: false,
    requiredColumns: ['log_id', 'employee_name', 'terminal_id', 'clearance_level'],
    expectedKeywords: ['WHERE', 'access_logs'],
    setupSql: `
      CREATE TABLE access_logs (
        log_id INTEGER PRIMARY KEY,
        token_code TEXT NOT NULL,
        employee_name TEXT NOT NULL,
        terminal_id TEXT NOT NULL,
        sector TEXT NOT NULL,
        clearance_level INTEGER NOT NULL,
        action_type TEXT NOT NULL,
        login_time TEXT NOT NULL,
        status TEXT NOT NULL
      );
      INSERT INTO access_logs VALUES
        (101, 'TK-204', 'Devon Morales', 'CORE-S1-02', 'Sector 1', 4, 'COMPACT', '02:05:12', 'OK'),
        (102, 'TK-311', 'Priya Nair', 'CORE-S2-01', 'Sector 2', 5, 'BACKUP', '02:14:40', 'OK'),
        (103, 'SL-884', 'Dr. Soren Lindqvist', 'MAINT-S7-01', 'Sector 7', 8, 'OVERRIDE', '02:37:09', 'FLAGGED'),
        (104, 'RH-004', 'Rowan Hale', 'CORE-S1-09', 'Sector 1', 7, 'AUDIT', '02:22:18', 'OK'),
        (105, 'TK-509', 'Jules Mercer', 'CORE-S3-04', 'Sector 3', 3, 'READ', '02:30:01', 'OK'),
        (106, 'EV-901', 'Director Elena Vance', 'BUREAU-01', 'Sector 1', 9, 'MIRROR', '03:04:11', 'OK'),
        (107, 'MC-702', 'Marcus Chen', 'BUREAU-04', 'Sector 1', 7, 'MIRROR', '03:05:00', 'OK');
    `,
    tables: [
      {
        name: 'access_logs',
        description: 'Physical and terminal authentication logs for the Central Archive.',
        columns: [
          { name: 'log_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'token_code', type: 'TEXT' },
          { name: 'employee_name', type: 'TEXT' },
          { name: 'terminal_id', type: 'TEXT' },
          { name: 'sector', type: 'TEXT' },
          { name: 'clearance_level', type: 'INTEGER' },
          { name: 'action_type', type: 'TEXT' },
          { name: 'login_time', type: 'TEXT' },
          { name: 'status', type: 'TEXT' },
        ],
      },
    ],
  },

  'm-02-02': {
    missionId: 'm-02-02',
    databaseName: 'archive_security_b2.db',
    starterSql: "-- OP-02.2: Find OVERRIDE actions in Sector 7\nSELECT ",
    solutionSql:
      "SELECT log_id, token_code, employee_name, login_time FROM access_logs WHERE action_type = 'OVERRIDE' AND sector = 'Sector 7';",
    orderMatters: false,
    requiredColumns: ['log_id', 'token_code', 'employee_name', 'login_time'],
    expectedKeywords: ['WHERE', 'AND'],
    setupSql: `
      CREATE TABLE access_logs (
        log_id INTEGER PRIMARY KEY,
        token_code TEXT NOT NULL,
        employee_name TEXT NOT NULL,
        terminal_id TEXT NOT NULL,
        sector TEXT NOT NULL,
        clearance_level INTEGER NOT NULL,
        action_type TEXT NOT NULL,
        login_time TEXT NOT NULL,
        status TEXT NOT NULL
      );
      INSERT INTO access_logs VALUES
        (101, 'TK-204', 'Devon Morales', 'CORE-S1-02', 'Sector 1', 4, 'COMPACT', '02:05:12', 'OK'),
        (102, 'TK-311', 'Priya Nair', 'CORE-S7-02', 'Sector 7', 5, 'BACKUP', '02:14:40', 'OK'),
        (103, 'SL-884', 'Dr. Soren Lindqvist', 'MAINT-S7-01', 'Sector 7', 8, 'OVERRIDE', '02:37:09', 'FLAGGED'),
        (104, 'RH-004', 'Rowan Hale', 'CORE-S1-09', 'Sector 1', 7, 'OVERRIDE', '02:22:18', 'OK'),
        (105, 'SL-884', 'Dr. Soren Lindqvist', 'MAINT-S7-04', 'Sector 7', 8, 'OVERRIDE', '02:41:02', 'FLAGGED');
    `,
    tables: [
      {
        name: 'access_logs',
        description: 'Archive authentication log entries from 02:00–03:00 AM.',
        columns: [
          { name: 'log_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'token_code', type: 'TEXT' },
          { name: 'employee_name', type: 'TEXT' },
          { name: 'terminal_id', type: 'TEXT' },
          { name: 'sector', type: 'TEXT' },
          { name: 'clearance_level', type: 'INTEGER' },
          { name: 'action_type', type: 'TEXT' },
          { name: 'login_time', type: 'TEXT' },
          { name: 'status', type: 'TEXT' },
        ],
      },
    ],
  },

  'm-02-03': {
    missionId: 'm-02-03',
    databaseName: 'archive_security_b2.db',
    starterSql: "-- OP-02.3: Match MAINT-S7% terminals OR FLAGGED status\nSELECT ",
    solutionSql:
      "SELECT log_id, token_code, terminal_id, status FROM access_logs WHERE terminal_id LIKE 'MAINT-S7%' OR status = 'FLAGGED';",
    orderMatters: false,
    requiredColumns: ['log_id', 'token_code', 'terminal_id', 'status'],
    expectedKeywords: ['LIKE', 'OR'],
    setupSql: `
      CREATE TABLE access_logs (
        log_id INTEGER PRIMARY KEY,
        token_code TEXT NOT NULL,
        employee_name TEXT NOT NULL,
        terminal_id TEXT NOT NULL,
        sector TEXT NOT NULL,
        status TEXT NOT NULL
      );
      INSERT INTO access_logs VALUES
        (201, 'TK-204', 'Devon Morales', 'CORE-S1-02', 'Sector 1', 'OK'),
        (202, 'SL-884', 'Dr. Soren Lindqvist', 'MAINT-S7-01', 'Sector 7', 'OK'),
        (203, 'SL-884', 'Dr. Soren Lindqvist', 'MAINT-S7-04', 'Sector 7', 'FLAGGED'),
        (204, 'RH-004', 'Rowan Hale', 'CORE-S1-09', 'Sector 1', 'FLAGGED'),
        (205, 'TK-311', 'Priya Nair', 'MAINT-S2-08', 'Sector 2', 'OK');
    `,
    tables: [
      {
        name: 'access_logs',
        description: 'Filtered night-shift terminal authentication logs.',
        columns: [
          { name: 'log_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'token_code', type: 'TEXT' },
          { name: 'employee_name', type: 'TEXT' },
          { name: 'terminal_id', type: 'TEXT' },
          { name: 'sector', type: 'TEXT' },
          { name: 'status', type: 'TEXT' },
        ],
      },
    ],
  },

  // ==================== CHAPTER 03 ====================
  'm-03-01': {
    missionId: 'm-03-01',
    databaseName: 'relay_intercept_11.db',
    starterSql: '-- OP-03.1: List unique relay_node values sorted A-Z\nSELECT ',
    solutionSql: 'SELECT DISTINCT relay_node FROM comm_packets ORDER BY relay_node ASC;',
    orderMatters: true,
    requiredColumns: ['relay_node'],
    expectedKeywords: ['DISTINCT', 'ORDER BY'],
    setupSql: `
      CREATE TABLE comm_packets (
        packet_id TEXT PRIMARY KEY,
        relay_node TEXT NOT NULL,
        destination_subnet TEXT NOT NULL,
        payload_mb INTEGER NOT NULL,
        encrypted INTEGER NOT NULL,
        sent_at TEXT NOT NULL
      );
      INSERT INTO comm_packets VALUES
        ('PKT-01', 'RELAY-04', 'SUBNET-CIV-01', 4, 0, '02:35:01'),
        ('PKT-02', 'RELAY-09', 'SUBNET-EXT-44', 185, 1, '02:41:12'),
        ('PKT-03', 'RELAY-02', 'SUBNET-CIV-03', 8, 0, '02:36:44'),
        ('PKT-04', 'RELAY-09', 'SUBNET-EXT-44', 162, 1, '02:41:55'),
        ('PKT-05', 'RELAY-01', 'SUBNET-CIV-02', 3, 0, '02:38:10'),
        ('PKT-06', 'RELAY-04', 'SUBNET-CIV-01', 6, 1, '02:39:05'),
        ('PKT-07', 'RELAY-09', 'SUBNET-EXT-44', 133, 1, '02:42:40'),
        ('PKT-08', 'RELAY-06', 'SUBNET-CIV-05', 11, 0, '02:40:00');
    `,
    tables: [
      {
        name: 'comm_packets',
        description: 'Intercepted encrypted and routine network packets leaked by Kira Sato.',
        columns: [
          { name: 'packet_id', type: 'TEXT', isPrimaryKey: true },
          { name: 'relay_node', type: 'TEXT' },
          { name: 'destination_subnet', type: 'TEXT' },
          { name: 'payload_mb', type: 'INTEGER' },
          { name: 'encrypted', type: 'INTEGER', description: '1 = encrypted, 0 = plaintext' },
          { name: 'sent_at', type: 'TEXT' },
        ],
      },
    ],
  },

  'm-03-02': {
    missionId: 'm-03-02',
    databaseName: 'relay_intercept_11.db',
    starterSql: '-- OP-03.2: Find the top 3 largest packets by payload_mb\nSELECT ',
    solutionSql:
      'SELECT packet_id, relay_node, destination_subnet, payload_mb FROM comm_packets ORDER BY payload_mb DESC LIMIT 3;',
    orderMatters: true,
    requiredColumns: ['packet_id', 'relay_node', 'destination_subnet', 'payload_mb'],
    expectedKeywords: ['ORDER BY', 'DESC', 'LIMIT'],
    setupSql: `
      CREATE TABLE comm_packets (
        packet_id TEXT PRIMARY KEY,
        relay_node TEXT NOT NULL,
        destination_subnet TEXT NOT NULL,
        payload_mb INTEGER NOT NULL,
        encrypted INTEGER NOT NULL,
        sent_at TEXT NOT NULL
      );
      INSERT INTO comm_packets VALUES
        ('PKT-01', 'RELAY-04', 'SUBNET-CIV-01', 4, 0, '02:35:01'),
        ('PKT-02', 'RELAY-09', 'SUBNET-EXT-44', 185, 1, '02:41:12'),
        ('PKT-03', 'RELAY-02', 'SUBNET-CIV-03', 8, 0, '02:36:44'),
        ('PKT-04', 'RELAY-09', 'SUBNET-EXT-44', 162, 1, '02:41:55'),
        ('PKT-05', 'RELAY-01', 'SUBNET-CIV-02', 42, 1, '02:38:10'),
        ('PKT-07', 'RELAY-09', 'SUBNET-EXT-44', 133, 1, '02:42:40'),
        ('PKT-08', 'RELAY-06', 'SUBNET-CIV-05', 11, 0, '02:40:00');
    `,
    tables: [
      {
        name: 'comm_packets',
        description: 'Intercepted packet bursts prior to 02:43 AM.',
        columns: [
          { name: 'packet_id', type: 'TEXT', isPrimaryKey: true },
          { name: 'relay_node', type: 'TEXT' },
          { name: 'destination_subnet', type: 'TEXT' },
          { name: 'payload_mb', type: 'INTEGER' },
          { name: 'encrypted', type: 'INTEGER' },
          { name: 'sent_at', type: 'TEXT' },
        ],
      },
    ],
  },

  'm-03-03': {
    missionId: 'm-03-03',
    databaseName: 'relay_intercept_11.db',
    starterSql: "-- OP-03.3: Reconstruct encrypted RELAY-09 bursts > 50 MB in chronological order\nSELECT ",
    solutionSql:
      "SELECT packet_id, sent_at, payload_mb, destination_subnet FROM comm_packets WHERE relay_node = 'RELAY-09' AND encrypted = 1 AND payload_mb > 50 ORDER BY sent_at ASC;",
    orderMatters: true,
    requiredColumns: ['packet_id', 'sent_at', 'payload_mb', 'destination_subnet'],
    expectedKeywords: ['WHERE', 'ORDER BY'],
    setupSql: `
      CREATE TABLE comm_packets (
        packet_id TEXT PRIMARY KEY,
        relay_node TEXT NOT NULL,
        destination_subnet TEXT NOT NULL,
        payload_mb INTEGER NOT NULL,
        encrypted INTEGER NOT NULL,
        sent_at TEXT NOT NULL
      );
      INSERT INTO comm_packets VALUES
        ('PKT-09', 'RELAY-09', 'SUBNET-EXT-44', 12, 1, '02:40:01'),
        ('PKT-07', 'RELAY-09', 'SUBNET-EXT-44', 133, 1, '02:42:40'),
        ('PKT-02', 'RELAY-09', 'SUBNET-EXT-44', 185, 1, '02:41:12'),
        ('PKT-10', 'RELAY-09', 'SUBNET-CIV-01', 90, 0, '02:41:30'),
        ('PKT-04', 'RELAY-09', 'SUBNET-EXT-44', 162, 1, '02:41:55'),
        ('PKT-11', 'RELAY-04', 'SUBNET-EXT-44', 110, 1, '02:41:20');
    `,
    tables: [
      {
        name: 'comm_packets',
        description: 'Intercepted RELAY-09 transmission stream.',
        columns: [
          { name: 'packet_id', type: 'TEXT', isPrimaryKey: true },
          { name: 'relay_node', type: 'TEXT' },
          { name: 'destination_subnet', type: 'TEXT' },
          { name: 'payload_mb', type: 'INTEGER' },
          { name: 'encrypted', type: 'INTEGER' },
          { name: 'sent_at', type: 'TEXT' },
        ],
      },
    ],
  },

  // ==================== CHAPTER 04 ====================
  'm-04-01': {
    missionId: 'm-04-01',
    databaseName: 'clearinghouse_ledger.db',
    starterSql: "-- OP-04.1: Count cleared transactions and sum their credits\nSELECT ",
    solutionSql:
      "SELECT COUNT(*) AS tx_count, SUM(amount_credits) AS total_credits FROM transactions WHERE status = 'CLEARED';",
    orderMatters: false,
    requiredColumns: ['tx_count', 'total_credits'],
    expectedKeywords: ['COUNT', 'SUM', 'WHERE'],
    setupSql: `
      CREATE TABLE transactions (
        tx_id TEXT PRIMARY KEY,
        sender_account TEXT NOT NULL,
        recipient_account TEXT NOT NULL,
        amount_credits INTEGER NOT NULL,
        tx_date TEXT NOT NULL,
        status TEXT NOT NULL
      );
      INSERT INTO transactions VALUES
        ('TX-01', 'ACC-9042', 'SHELL-HELIOS-01', 48000, '2042-10-10', 'CLEARED'),
        ('TX-02', 'ACC-9042', 'SHELL-HELIOS-01', 49000, '2042-10-11', 'CLEARED'),
        ('TX-03', 'ACC-9042', 'SHELL-HELIOS-01', 47500, '2042-10-12', 'CLEARED'),
        ('TX-04', 'ACC-9042', 'SHELL-VECTRA-09', 45000, '2042-10-12', 'CLEARED'),
        ('TX-05', 'ACC-1102', 'CIVIC-GRID-01', 120000, '2042-10-13', 'CLEARED'),
        ('TX-06', 'ACC-9042', 'SHELL-VECTRA-09', 44000, '2042-10-13', 'CLEARED'),
        ('TX-07', 'ACC-3301', 'TRANSIT-OPS', 85000, '2042-10-13', 'PENDING'),
        ('TX-08', 'ACC-9042', 'SHELL-VECTRA-09', 46000, '2042-10-14', 'CLEARED');
    `,
    tables: [
      {
        name: 'transactions',
        description: 'Neoterra Financial Clearinghouse ledger (Oct 10–14, 2042).',
        columns: [
          { name: 'tx_id', type: 'TEXT', isPrimaryKey: true },
          { name: 'sender_account', type: 'TEXT' },
          { name: 'recipient_account', type: 'TEXT' },
          { name: 'amount_credits', type: 'INTEGER' },
          { name: 'tx_date', type: 'TEXT' },
          { name: 'status', type: 'TEXT' },
        ],
      },
    ],
  },

  'm-04-02': {
    missionId: 'm-04-02',
    databaseName: 'clearinghouse_ledger.db',
    starterSql: '-- OP-04.2: Group transactions by sender_account\nSELECT ',
    solutionSql:
      'SELECT sender_account, COUNT(*) AS transfer_count, SUM(amount_credits) AS total_sent FROM transactions GROUP BY sender_account ORDER BY total_sent DESC;',
    orderMatters: true,
    requiredColumns: ['sender_account', 'transfer_count', 'total_sent'],
    expectedKeywords: ['GROUP BY', 'SUM', 'COUNT'],
    setupSql: `
      CREATE TABLE transactions (
        tx_id TEXT PRIMARY KEY,
        sender_account TEXT NOT NULL,
        recipient_account TEXT NOT NULL,
        amount_credits INTEGER NOT NULL,
        status TEXT NOT NULL
      );
      INSERT INTO transactions VALUES
        ('TX-01', 'ACC-9042', 'SHELL-HELIOS-01', 48000, 'CLEARED'),
        ('TX-02', 'ACC-9042', 'SHELL-HELIOS-01', 49000, 'CLEARED'),
        ('TX-03', 'ACC-9042', 'SHELL-HELIOS-01', 47500, 'CLEARED'),
        ('TX-04', 'ACC-9042', 'SHELL-VECTRA-09', 45000, 'CLEARED'),
        ('TX-05', 'ACC-9042', 'SHELL-VECTRA-09', 44000, 'CLEARED'),
        ('TX-06', 'ACC-9042', 'SHELL-VECTRA-09', 46000, 'CLEARED'),
        ('TX-07', 'ACC-9042', 'SHELL-HELIOS-01', 49500, 'CLEARED'),
        ('TX-08', 'ACC-9042', 'SHELL-HELIOS-01', 43000, 'CLEARED'),
        ('TX-09', 'ACC-9042', 'SHELL-VECTRA-09', 40000, 'CLEARED'),
        ('TX-10', 'ACC-1102', 'CIVIC-GRID-01', 120000, 'CLEARED'),
        ('TX-11', 'ACC-3301', 'TRANSIT-OPS', 85000, 'CLEARED');
    `,
    tables: [
      {
        name: 'transactions',
        description: 'Municipal clearinghouse transfers grouped by sender.',
        columns: [
          { name: 'tx_id', type: 'TEXT', isPrimaryKey: true },
          { name: 'sender_account', type: 'TEXT' },
          { name: 'recipient_account', type: 'TEXT' },
          { name: 'amount_credits', type: 'INTEGER' },
          { name: 'status', type: 'TEXT' },
        ],
      },
    ],
  },

  'm-04-03': {
    missionId: 'm-04-03',
    databaseName: 'clearinghouse_boss.db',
    starterSql: "-- OP-04.3 BOSS: Isolate structured shell recipients using GROUP BY & HAVING\nSELECT ",
    solutionSql:
      "SELECT recipient_account, COUNT(*) AS payment_count, SUM(amount_credits) AS total_received, MAX(amount_credits) AS max_single FROM transactions WHERE status = 'CLEARED' GROUP BY recipient_account HAVING COUNT(*) >= 3 AND SUM(amount_credits) > 100000 AND MAX(amount_credits) < 50000 ORDER BY total_received DESC;",
    orderMatters: true,
    requiredColumns: ['recipient_account', 'payment_count', 'total_received', 'max_single'],
    expectedKeywords: ['GROUP BY', 'HAVING', 'MAX'],
    setupSql: `
      CREATE TABLE transactions (
        tx_id TEXT PRIMARY KEY,
        sender_account TEXT NOT NULL,
        recipient_account TEXT NOT NULL,
        amount_credits INTEGER NOT NULL,
        status TEXT NOT NULL
      );
      INSERT INTO transactions VALUES
        ('TX-01', 'ACC-9042', 'SHELL-HELIOS-01', 48000, 'CLEARED'),
        ('TX-02', 'ACC-9042', 'SHELL-HELIOS-01', 49000, 'CLEARED'),
        ('TX-03', 'ACC-9042', 'SHELL-HELIOS-01', 47500, 'CLEARED'),
        ('TX-04', 'ACC-9042', 'SHELL-HELIOS-01', 49500, 'CLEARED'),
        ('TX-05', 'ACC-9042', 'SHELL-VECTRA-09', 45000, 'CLEARED'),
        ('TX-06', 'ACC-9042', 'SHELL-VECTRA-09', 44000, 'CLEARED'),
        ('TX-07', 'ACC-9042', 'SHELL-VECTRA-09', 46000, 'CLEARED'),
        ('TX-08', 'ACC-1102', 'CIVIC-GRID-01', 60000, 'CLEARED'),
        ('TX-09', 'ACC-1102', 'CIVIC-GRID-01', 55000, 'CLEARED'),
        ('TX-10', 'ACC-1102', 'CIVIC-GRID-01', 52000, 'CLEARED'),
        ('TX-11', 'ACC-3301', 'SMALL-VENDOR', 20000, 'CLEARED'),
        ('TX-12', 'ACC-3301', 'SMALL-VENDOR', 25000, 'CLEARED'),
        ('TX-13', 'ACC-3301', 'SMALL-VENDOR', 18000, 'CLEARED'),
        ('TX-14', 'ACC-9042', 'SHELL-GHOST-02', 45000, 'PENDING'),
        ('TX-15', 'ACC-9042', 'SHELL-GHOST-02', 45000, 'PENDING'),
        ('TX-16', 'ACC-9042', 'SHELL-GHOST-02', 45000, 'PENDING');
    `,
    tables: [
      {
        name: 'transactions',
        description: 'Full clearinghouse ledger for Boss Structuring Analysis.',
        columns: [
          { name: 'tx_id', type: 'TEXT', isPrimaryKey: true },
          { name: 'sender_account', type: 'TEXT' },
          { name: 'recipient_account', type: 'TEXT' },
          { name: 'amount_credits', type: 'INTEGER' },
          { name: 'status', type: 'TEXT' },
        ],
      },
    ],
  },
};
