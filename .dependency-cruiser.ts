import type { IConfiguration } from 'dependency-cruiser'

const config: IConfiguration = {
    extends: '@jubstaa/config/dependency-cruiser',
    forbidden: [
        {
            from: {
                orphan: true,
                pathNot: [
                    '\\.d\\.ts$',
                    '\\.test\\.tsx?$',
                    '^[^/]+\\.config\\.(ts|mts|mjs|cjs)$',
                    '^src/instrumentation(-client)?\\.ts$',
                    '^src/app/.*/(page|layout|not-found|error|global-error|loading|route|template|default|opengraph-image|twitter-image|icon|apple-icon|manifest|robots|sitemap)\\.(tsx?|js)$',
                    '^src/app/(page|layout|not-found|error|global-error|loading|route|template|default|opengraph-image|twitter-image|icon|apple-icon|manifest|robots|sitemap)\\.(tsx?|js)$',
                ],
            },
            name: 'no-orphans',
            severity: 'error',
            to: {},
        },
        {
            from: { path: '^src', pathNot: '\\.test\\.tsx?$' },
            name: 'not-to-dev-dep',
            severity: 'error',
            to: {
                dependencyTypes: ['npm-dev'],
                dependencyTypesNot: ['type-only'],
                pathNot: ['node_modules/@types/'],
            },
        },
        {
            from: { path: '^src/lib/' },
            name: 'lib-not-to-app-or-features',
            severity: 'error',
            to: { path: '^src/(app|features)/' },
        },
    ],
    options: {
        exclude: { path: ['node_modules', '\\.next'] },
    },
}

export default config
