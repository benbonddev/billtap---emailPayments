# RAISE-X33

Designer observation during the C12-1 fold, at baa5d7c9a2d40520cb320217923307745d285579. Synthetic.

An accepted attempt of $100 paid Sep 30 has two live allocations, $50 on K (due Oct 15) and $50 on L (due Nov 15). K is closed `nothing_due` with `closedAsOf` Oct 17. K also holds an accepted $50 attempt paid Sep 30. A verified return of the $100 attempt, effective Oct 19, is decided. The engine marks the attempt failed and reverses both allocations. The correction's own cycle is the attempt's last-held key, L. `clear_closure` is emitted only for that cycle and only on a Reopen outcome. K's closure stays, and the combined view reports K settled with 0 remaining. When the other $50 payment is returned first, or later, K's final balance also depends on the order (0 or 5000 cents remaining). No engine path was found that creates a split allocation. The Allocation record and spec 03 line 18 permit one.
