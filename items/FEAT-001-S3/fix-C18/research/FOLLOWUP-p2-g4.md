FOLLOWUP (neutral missions I found but did not need for this group):
1. Establish what the finalizer that stamps Card records computes: which CardSpec field ("occurrences they show", DD-23) feeds `cycleRevisions` and `hostFingerprints`, and where a CardSpec becomes a Card record. Not in the code at this revision (see M18).
2. Establish from the host reference (context/HOST-REFERENCE.md, not read) whether HostOccurrence.payments can list one paymentId under two occurrences, and whether OccurrenceKey is unique across bills.
