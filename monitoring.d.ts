import type { ErrorEvent } from '@sentry/node';
export declare function readErrorReportingConfig(env: NodeJS.ProcessEnv): {
    dsn: string;
    environment: string;
};
export declare function makeErrorReport(event: Pick<ErrorEvent, 'event_id' | 'timestamp'>, environment: string): ErrorEvent;
export declare function reportUnexpectedCommandFailure(): Promise<void>;
