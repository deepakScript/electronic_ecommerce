/**
 * App configuration (used everywhere in the app)
 * NEVER use process.env directly in business logic
 */
export declare const config: {
    readonly app: {
        readonly env: "development" | "staging" | "production";
        readonly port: number;
        readonly frontendUrl: string;
    };
    readonly db: {
        readonly postgresUrl: string;
    };
    readonly auth: {
        readonly jwtSecret: string;
    };
    readonly log: {
        readonly dir: string;
    };
};
//# sourceMappingURL=config.d.ts.map