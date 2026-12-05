// Babel transforms TypeScript for Jest only; type-checking is `npm run typecheck` (DD-02).
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    '@babel/preset-typescript',
  ],
};
