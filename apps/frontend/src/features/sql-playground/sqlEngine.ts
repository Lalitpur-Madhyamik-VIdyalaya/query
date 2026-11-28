import type { Database, SqlJsStatic } from 'sql.js';
import type {
  MissionDataset,
  QueryResultSet,
  SqlExecutionResponse,
  ValidationFeedback,
} from '@query/shared-types';

const MAX_DISPLAY_ROWS = 500;

let sqlJsPromise: Promise<SqlJsStatic> | null = null;
const activeMissionDbs = new Map<string, Database>();

async function getSqlJs(): Promise<SqlJsStatic> {
  if (typeof window === 'undefined') {
    throw new Error('SQLite engine runs exclusively in the browser.');
  }
  if (!sqlJsPromise) {
    const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/$/, '');
    sqlJsPromise = import('sql.js').then((mod) => {
      const initFn = (mod.default ?? mod) as (config: {
        locateFile: (file: string) => string;
      }) => Promise<SqlJsStatic>;
      return initFn({
        locateFile: (file: string) =>
          file.endsWith('.wasm') ? `${basePath}/sql-wasm.wasm` : `${basePath}/${file}`,
      });
    });
  }
  return sqlJsPromise;
}

export function clearAllSqlInstances(): void {
  for (const db of activeMissionDbs.values()) {
    try {
      db.close();
    } catch {
      // ignore
    }
  }
  activeMissionDbs.clear();
}

export async function createIsolatedDatabase(dataset: MissionDataset): Promise<Database> {
  const SQL = await getSqlJs();
  const db = new SQL.Database();
  db.run('PRAGMA foreign_keys = ON;');
  db.run(dataset.setupSql);
  return db;
}

export async function getOrInitMissionDb(dataset: MissionDataset): Promise<Database> {
  const existing = activeMissionDbs.get(dataset.missionId);
  if (existing) return existing;
  const db = await createIsolatedDatabase(dataset);
  activeMissionDbs.set(dataset.missionId, db);
  return db;
}

export async function resetMissionDb(dataset: MissionDataset): Promise<Database> {
  const existing = activeMissionDbs.get(dataset.missionId);
  if (existing) {
    try {
      existing.close();
    } catch {
      // ignore
    }
    activeMissionDbs.delete(dataset.missionId);
  }
  const db = await createIsolatedDatabase(dataset);
  activeMissionDbs.set(dataset.missionId, db);
  return db;
}

export async function getSampleRows(
  dataset: MissionDataset,
  tableName: string,
  limit = 5
): Promise<QueryResultSet | null> {
  const db = await getOrInitMissionDb(dataset);
  const validTable = dataset.tables.some((t) => t.name === tableName);
  if (!validTable) return null;

  try {
    const res = db.exec(`SELECT * FROM "${tableName}" LIMIT ${limit};`);
    if (!res.length) return { columns: [], rows: [], rowCount: 0 };
    const first = res[0];
    return {
      columns: first.columns,
      rows: first.values as (string | number | null)[][],
      rowCount: first.values.length,
    };
  } catch {
    return null;
  }
}

function checkQuerySafety(sql: string): string | null {
  const trimmed = sql.trim();
  if (!trimmed) return 'Please enter an SQL query before running.';
  if (trimmed.length > 8000) return 'Query exceeds the 8,000 character safety limit.';
  if (/\bATTACH\s+DATABASE\b/i.test(trimmed)) {
    return 'ATTACH DATABASE is disabled in the DATA BUREAU sandbox.';
  }
  if (/\bWITH\s+RECURSIVE\b/i.test(trimmed)) {
    return 'Recursive CTEs are disabled in the sandbox to prevent infinite loops.';
  }
  return null;
}

export async function executeStudentSql(
  dataset: MissionDataset,
  sql: string
): Promise<SqlExecutionResponse> {
  const safetyError = checkQuerySafety(sql);
  if (safetyError) {
    return { ok: false, results: [], error: safetyError, durationMs: 0 };
  }

  const db = await getOrInitMissionDb(dataset);
  const start = performance.now();

  try {
    const rawResults = db.exec(sql);
    const durationMs = Math.max(1, Math.round(performance.now() - start));
    const rowsModified = db.getRowsModified();

    const results: QueryResultSet[] = rawResults.map((r) => {
      const truncated = r.values.length > MAX_DISPLAY_ROWS;
      const sliced = truncated ? r.values.slice(0, MAX_DISPLAY_ROWS) : r.values;
      return {
        columns: r.columns,
        rows: sliced as (string | number | null)[][],
        rowCount: r.values.length,
        truncated,
      };
    });

    return {
      ok: true,
      results,
      durationMs,
      rowsModified,
    };
  } catch (err) {
    const durationMs = Math.max(1, Math.round(performance.now() - start));
    const message = err instanceof Error ? err.message : 'SQL execution failed.';
    return {
      ok: false,
      results: [],
      error: message,
      durationMs,
    };
  }
}

function normalizeCell(val: string | number | null | undefined): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') {
    return Number.isInteger(val) ? String(val) : Number(val.toFixed(4)).toString();
  }
  return String(val).trim();
}

function normalizeRow(row: (string | number | null)[]): string {
  return row.map(normalizeCell).join('\u001F');
}

export async function validateStudentQuery(
  dataset: MissionDataset,
  studentSql: string
): Promise<{ execution: SqlExecutionResponse; validation: ValidationFeedback }> {
  const safetyError = checkQuerySafety(studentSql);
  if (safetyError) {
    return {
      execution: { ok: false, results: [], error: safetyError, durationMs: 0 },
      validation: { passed: false, message: safetyError },
    };
  }

  const studentDb = await createIsolatedDatabase(dataset);
  const expectedDb = await createIsolatedDatabase(dataset);

  const start = performance.now();
  try {
    const studentRaw = studentDb.exec(studentSql);
    const durationMs = Math.max(1, Math.round(performance.now() - start));
    const rowsModified = studentDb.getRowsModified();

    const executionResults: QueryResultSet[] = studentRaw.map((r) => ({
      columns: r.columns,
      rows: r.values.slice(0, MAX_DISPLAY_ROWS) as (string | number | null)[][],
      rowCount: r.values.length,
      truncated: r.values.length > MAX_DISPLAY_ROWS,
    }));

    const expectedRaw = expectedDb.exec(dataset.solutionSql);

    let studentCompare = studentRaw[studentRaw.length - 1];
    let expectedCompare = expectedRaw[expectedRaw.length - 1];

    if (dataset.verifySql) {
      const sVerify = studentDb.exec(dataset.verifySql);
      const eVerify = expectedDb.exec(dataset.verifySql);
      studentCompare = sVerify[0];
      expectedCompare = eVerify[0];
      if (sVerify[0]) {
        executionResults.push({
          columns: sVerify[0].columns,
          rows: sVerify[0].values as (string | number | null)[][],
          rowCount: sVerify[0].values.length,
        });
      }
    }

    const execution: SqlExecutionResponse = {
      ok: true,
      results: executionResults,
      durationMs,
      rowsModified,
    };

    if (!studentCompare || !expectedCompare) {
      return {
        execution,
        validation: {
          passed: false,
          message:
            'Your query did not return a result table. Make sure you write a valid SELECT or DML statement.',
        },
      };
    }

    const studentColsLower = studentCompare.columns.map((c) => c.toLowerCase());
    if (dataset.requiredColumns && dataset.requiredColumns.length > 0) {
      const missingCols = dataset.requiredColumns.filter(
        (req) => !studentColsLower.includes(req.toLowerCase())
      );
      if (missingCols.length > 0) {
        return {
          execution,
          validation: {
            passed: false,
            message: `Result is missing expected column(s): ${missingCols.join(', ')}.`,
            details: [
              `Expected columns: ${dataset.requiredColumns.join(', ')}`,
              `Your query returned: ${studentCompare.columns.join(', ')}`,
            ],
            expectedRowCount: expectedCompare.values.length,
            actualRowCount: studentCompare.values.length,
          },
        };
      }
    }

    if (studentCompare.columns.length !== expectedCompare.columns.length) {
      return {
        execution,
        validation: {
          passed: false,
          message: `Expected ${expectedCompare.columns.length} column(s), but your query returned ${studentCompare.columns.length}.`,
          details: [
            `Expected columns: ${expectedCompare.columns.join(', ')}`,
            `Your columns: ${studentCompare.columns.join(', ')}`,
          ],
          expectedRowCount: expectedCompare.values.length,
          actualRowCount: studentCompare.values.length,
        },
      };
    }

    if (studentCompare.values.length !== expectedCompare.values.length) {
      return {
        execution,
        validation: {
          passed: false,
          message: `Row count mismatch: expected ${expectedCompare.values.length} row(s), got ${studentCompare.values.length}.`,
          details: ['Check your WHERE, JOIN, GROUP BY, HAVING, or LIMIT clauses.'],
          expectedRowCount: expectedCompare.values.length,
          actualRowCount: studentCompare.values.length,
        },
      };
    }

    const colIndexMap = expectedCompare.columns.map((expCol, idx) => {
      const found = studentColsLower.indexOf(expCol.toLowerCase());
      return found >= 0 ? found : idx;
    });

    const studentNormRows = studentCompare.values.map((row) =>
      normalizeRow(colIndexMap.map((i) => (row as (string | number | null)[])[i]))
    );
    const expectedNormRows = expectedCompare.values.map((row) =>
      normalizeRow(row as (string | number | null)[])
    );

    let matches = false;
    if (dataset.orderMatters) {
      matches = studentNormRows.every((r, i) => r === expectedNormRows[i]);
      if (!matches) {
        const sortedS = [...studentNormRows].sort();
        const sortedE = [...expectedNormRows].sort();
        if (sortedS.every((r, i) => r === sortedE[i])) {
          return {
            execution,
            validation: {
              passed: false,
              message: 'Your rows contain the right data, but the sort order does not match.',
              details: ['Check your ORDER BY column and direction (ASC vs DESC).'],
              expectedRowCount: expectedCompare.values.length,
              actualRowCount: studentCompare.values.length,
            },
          };
        }
      }
    } else {
      const sortedS = [...studentNormRows].sort();
      const sortedE = [...expectedNormRows].sort();
      matches = sortedS.every((r, i) => r === sortedE[i]);
    }

    if (!matches) {
      return {
        execution,
        validation: {
          passed: false,
          message:
            'Query executed cleanly, but the returned values do not match the expected evidence.',
          details: [
            'Inspect the table data in the Database Explorer and verify your filter or join conditions.',
          ],
          expectedRowCount: expectedCompare.values.length,
          actualRowCount: studentCompare.values.length,
        },
      };
    }

    return {
      execution,
      validation: {
        passed: true,
        message: 'Evidence verified. Result set matches DATA BUREAU forensic specification.',
        expectedRowCount: expectedCompare.values.length,
        actualRowCount: studentCompare.values.length,
      },
    };
  } catch (err) {
    const durationMs = Math.max(1, Math.round(performance.now() - start));
    const message = err instanceof Error ? err.message : 'SQL syntax or runtime error.';
    return {
      execution: { ok: false, results: [], error: message, durationMs },
      validation: { passed: false, message: `SQL Error: ${message}` },
    };
  } finally {
    try {
      studentDb.close();
      expectedDb.close();
    } catch {
      // ignore
    }
  }
}
