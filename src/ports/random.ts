// The Random port (DD-40): secure random bytes, used only for the store's `storeNonce`. BillTap
// supplies it on the platform's secure source (H-10); the test kit supplies a seeded one.

export interface Random {
  bytes(n: number): Uint8Array;
}
