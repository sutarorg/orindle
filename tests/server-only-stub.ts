// Vitest stand-in for the `server-only` marker package.
// Next.js resolves it with the react-server condition at build time; unit tests
// run in plain Node, where the real package intentionally throws.
export {};
