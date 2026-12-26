import assert from 'node:assert/strict';
import test from 'node:test';
import { makeErrorReport, readErrorReportingConfig } from './monitoring.js';

test('Sentry requires a separate app flag and HTTPS DSN', () => {
  const env = { CODEWARS_CLI_SENTRY_ENABLED: 'true', CODEWARS_CLI_SENTRY_DSN: 'https://public@example.invalid/1' };
  assert.deepEqual(readErrorReportingConfig(env), { dsn: env.CODEWARS_CLI_SENTRY_DSN, environment: 'production' });
  assert.equal(readErrorReportingConfig({ SENTRY_DSN: env.CODEWARS_CLI_SENTRY_DSN }), undefined);
  assert.equal(readErrorReportingConfig({ ...env, CODEWARS_CLI_SENTRY_ENABLED: 'false' }), undefined);
  assert.equal(readErrorReportingConfig({ ...env, CODEWARS_CLI_SENTRY_DSN: 'http://localhost' }), undefined);
});

test('the diagnostic never contains command, raw errors or user data', () => {
  const event = makeErrorReport({ event_id: 'test', timestamp: 1, message: 'private',
    user: { username: 'private' }, request: { url: 'private' }, breadcrumbs: [{ message: 'private' }],
    extra: { command: 'private' }, exception: { values: [{ value: 'private' }] } }, 'staging');
  assert.deepEqual(event, { type: undefined, event_id: 'test', timestamp: 1, level: 'error', platform: 'node',
    environment: 'staging', message: 'Codewars CLI command failed', fingerprint: ['codewars-cli-unofficial', 'unexpected-command-error'] });
});
