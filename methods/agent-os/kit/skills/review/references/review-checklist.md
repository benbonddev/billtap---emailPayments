# Review Checklist

Use this checklist selectively. Load only sections relevant to the changed stack.

## Cross-Cutting

- Verify input validation at trust boundaries.
- Verify authorization checks exist on every privileged action.
- Verify error handling preserves observability and does not leak secrets.
- Verify defaults are safe when config/env values are missing.
- Verify retries/timeouts/circuit-breakers avoid duplicate writes or cascading failure.

## JavaScript and TypeScript

- Check null/undefined handling on all optional values.
- Check narrowing paths after type guards and early returns.
- Check object spread/merge order for accidental overrides.
- Check async calls for dropped `await` and unhandled Promise rejections.
- Check date/time arithmetic for timezone and DST assumptions.
- Check numeric precision when values represent money or rates.

## React and React Native

- Check effect dependencies for stale closures and unintended reruns.
- Check state updates for race conditions across async handlers.
- Check memoization boundaries (`useMemo`, `useCallback`) for stale values.
- Check list rendering keys for stable identity across updates.
- Check navigation flows for missing params and unsafe defaults.
- Check unmount behavior for in-flight async work and subscriptions.

## API and Backend Logic

- Check request validation schema matches actual handler assumptions.
- Check idempotency for create/update endpoints exposed to retries.
- Check pagination and sorting for deterministic results.
- Check partial-failure behavior in multi-step operations.
- Check logging context includes stable identifiers for debugging.

## Data and Persistence

- Check transaction boundaries around multi-write operations.
- Check migration scripts for backward compatibility and rollback safety.
- Check uniqueness/foreign-key assumptions against real schema constraints.
- Check read-after-write consistency assumptions when caches/replicas are used.
- Check soft-delete filters are consistently applied.

## Performance and Reliability

- Check diff for new N+1 query or repeated expensive computation patterns.
- Check hot loops for accidental quadratic behavior.
- Check resource cleanup in long-lived processes.
- Check cache invalidation and TTL assumptions.
- Check large payload handling and memory pressure hotspots.

## Testing

- Check tests cover normal path, edge path, and failure path for changed behavior.
- Check tests assert outcomes, not only implementation details.
- Check test fixtures remain realistic after schema/contract changes.
- Check snapshot updates for hidden behavioral changes.
