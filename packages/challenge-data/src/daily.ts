import type { MissionDataset } from '@query/shared-types';

export const DAILY_DATASETS: Record<string, MissionDataset> = {
  'daily-01': {
    missionId: 'daily-01',
    databaseName: 'daily_intercept_a.db',
    starterSql: '-- DAILY-A: Top 3 flagged relays by bytes_kb DESC\nSELECT ',
    solutionSql:
      'SELECT relay_code, sector, bytes_kb FROM daily_relays WHERE flagged = 1 ORDER BY bytes_kb DESC LIMIT 3;',
    orderMatters: true,
    requiredColumns: ['relay_code', 'sector', 'bytes_kb'],
    expectedKeywords: ['WHERE', 'ORDER BY', 'LIMIT'],
    setupSql: `
      CREATE TABLE daily_relays (
        relay_code TEXT PRIMARY KEY,
        sector TEXT NOT NULL,
        bytes_kb INTEGER NOT NULL,
        flagged INTEGER NOT NULL
      );
      INSERT INTO daily_relays VALUES
        ('RLY-301', 'Sector 3', 84200, 1),
        ('RLY-302', 'Sector 3', 12400, 0),
        ('RLY-303', 'Sector 7', 96100, 1),
        ('RLY-304', 'Sector 4', 71500, 1),
        ('RLY-305', 'Sector 1', 150000, 0),
        ('RLY-306', 'Sector 3', 52000, 1);
    `,
    tables: [
      {
        name: 'daily_relays',
        description: 'Overnight relay traffic telemetry.',
        columns: [
          { name: 'relay_code', type: 'TEXT', isPrimaryKey: true },
          { name: 'sector', type: 'TEXT' },
          { name: 'bytes_kb', type: 'INTEGER' },
          { name: 'flagged', type: 'INTEGER' },
        ],
      },
    ],
  },
  'daily-02': {
    missionId: 'daily-02',
    databaseName: 'daily_parity_b.db',
    starterSql: '-- DAILY-B: Sectors with total missing_rows > 500\nSELECT ',
    solutionSql:
      'SELECT sector, SUM(missing_rows) AS total_missing FROM daily_parity GROUP BY sector HAVING SUM(missing_rows) > 500 ORDER BY total_missing DESC;',
    orderMatters: true,
    requiredColumns: ['sector', 'total_missing'],
    expectedKeywords: ['GROUP BY', 'HAVING'],
    setupSql: `
      CREATE TABLE daily_parity (
        check_id INTEGER PRIMARY KEY,
        sector TEXT NOT NULL,
        missing_rows INTEGER NOT NULL
      );
      INSERT INTO daily_parity VALUES
        (1, 'Sector 4', 420),
        (2, 'Sector 4', 310),
        (3, 'Sector 2', 180),
        (4, 'Sector 7', 610),
        (5, 'Sector 2', 120);
    `,
    tables: [
      {
        name: 'daily_parity',
        description: 'Overnight sector parity scan.',
        columns: [
          { name: 'check_id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'sector', type: 'TEXT' },
          { name: 'missing_rows', type: 'INTEGER' },
        ],
      },
    ],
  },
  'daily-03': {
    missionId: 'daily-03',
    databaseName: 'daily_tokens_c.db',
    starterSql: '-- DAILY-C: Find orphaned tokens with no matching staff_id\nSELECT ',
    solutionSql:
      'SELECT t.token_code, t.last_terminal FROM daily_tokens t LEFT JOIN daily_staff s ON t.staff_id = s.staff_id WHERE s.staff_id IS NULL ORDER BY t.token_code ASC;',
    orderMatters: true,
    requiredColumns: ['token_code', 'last_terminal'],
    expectedKeywords: ['LEFT JOIN', 'IS NULL'],
    setupSql: `
      CREATE TABLE daily_staff (
        staff_id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL
      );
      CREATE TABLE daily_tokens (
        token_code TEXT PRIMARY KEY,
        staff_id TEXT NOT NULL,
        last_terminal TEXT NOT NULL
      );
      INSERT INTO daily_staff VALUES
        ('STF-01', 'Marcus Chen'),
        ('STF-02', 'Elena Vance');
      INSERT INTO daily_tokens VALUES
        ('TKN-101', 'STF-01', 'BUREAU-04'),
        ('TKN-204', 'STF-99', 'MAINT-S7-02'),
        ('TKN-102', 'STF-02', 'BUREAU-01'),
        ('TKN-309', 'STF-88', 'RELAY-09');
    `,
    tables: [
      {
        name: 'daily_tokens',
        description: 'Active hardware tokens seen overnight.',
        columns: [
          { name: 'token_code', type: 'TEXT', isPrimaryKey: true },
          { name: 'staff_id', type: 'TEXT' },
          { name: 'last_terminal', type: 'TEXT' },
        ],
      },
      {
        name: 'daily_staff',
        description: 'Verified Bureau and Archive personnel.',
        columns: [
          { name: 'staff_id', type: 'TEXT', isPrimaryKey: true },
          { name: 'full_name', type: 'TEXT' },
        ],
      },
    ],
  },
};
