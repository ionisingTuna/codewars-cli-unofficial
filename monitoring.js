const FAILURE = 'Codewars CLI command failed';
const GROUP = ['codewars-cli-unofficial', 'unexpected-command-error'];
export function readErrorReportingConfig(env) {
    if (env.CODEWARS_CLI_SENTRY_ENABLED !== 'true')
        return undefined;
    const dsn = env.CODEWARS_CLI_SENTRY_DSN?.trim();
    if (!dsn)
        return undefined;
    try {
        if (new URL(dsn).protocol !== 'https:')
            return undefined;
    }
    catch {
        return undefined;
    }
    return { dsn, environment: env.CODEWARS_CLI_SENTRY_ENVIRONMENT?.trim() || 'production' };
}
export function makeErrorReport(event, environment) {
    return { type: undefined, event_id: event.event_id, timestamp: event.timestamp, level: 'error', platform: 'node',
        environment, message: FAILURE, fingerprint: GROUP };
}
export async function reportUnexpectedCommandFailure() {
    const config = readErrorReportingConfig(process.env);
    if (!config)
        return;
    try {
        const { init, captureEvent, flush } = await import('@sentry/node');
        init({ ...config, defaultIntegrations: false, skipOpenTelemetrySetup: true,
            sendDefaultPii: false, sendClientReports: false, enableLogs: false, tracesSampleRate: 0,
            beforeSend: (event) => makeErrorReport(event, config.environment) });
        captureEvent(makeErrorReport({}, config.environment));
        await flush(750);
    }
    catch { /* Optional reporting must not change the CLI's error behavior. */ }
}
