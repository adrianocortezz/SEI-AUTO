# QA CSV read bound — proposed SDD
2026-12-06. Original MIT documentation; AI assistance: ChatGPT.
Base: PR #5, b8194fed181a26ac8d5f71363727948659bae7b2. Coordination: existing comment #issuecomment-7450700478; no duplicate PR.
## Constitution and sources
Reviewed proposed constitution in PR #12 (C1–C6, G2, ADR-G01), not yet approved. Reviewed complete base tree, PR #5 patch, existing discussion, LICENSE (MIT), CLI and CI workflows. No third-party code or new dependency; Python standard-library APIs only.
## Spec / clarify
QA-CSV-01: a tiny synthetic CSV must not trigger a huge read request merely because the configured byte limit is extreme. Reject the option before opening the file or read in bounded chunks subject to an explicit total cap.
QA-CSV-02: preserve exact byte boundary, reject excess without partial stdout, fixed error messages; reconcile PR #4.
Clarify: operational cap and block size require contract review; 64 KiB below is a proposed probe threshold, not an approved product limit. No claim of total process memory bound.
## Plan / tasks
- [x] Inspect tree, branches, PRs, constitution proposal and existing QA comment.
- [x] Prepare allocation-free regression recipe below.
- [ ] Agree cap and error contract with PR #5 owner.
- [ ] Run probe against base and corrected implementation; move to unittest discovery after contract approval.
- [ ] Verify exact-head CI and combined Windows/Linux regression with #4/#6/#8.
## Implement (test recipe only)
Run from repository root with Python, after saving the following as a temporary script or executing via stdin. The mock never allocates according to the requested size. This is a desired-behavior test, expected to fail on the inspected base; it is deliberately outside automatic discovery until the contract is approved.
```python
import io
import sys
from contextlib import redirect_stdout, redirect_stderr
from unittest.mock import patch
from sei_auto.__main__ import main

class GuardedCSV(io.BytesIO):
    def read(self, size=-1):
        assert 0 <= size <= 65536, "unbounded read request"
        return super().read(size)

out, err = io.StringIO(), io.StringIO()
with patch("builtins.open", return_value=GuardedCSV(
        b"id,vencimento\nA,2026-12-01\n")) as opened:
    with redirect_stdout(out), redirect_stderr(err):
        try:
            status = main(["synthetic.csv", "--hoje", "2026-12-01",
                           "--max-bytes", str(sys.maxsize - 1)])
        except SystemExit as exc:
            assert exc.code == 2
            opened.assert_not_called()
            assert not out.getvalue()
        else:
            assert status == 0
            assert '"id": "A"' in out.getvalue()
```
## Matrix
| Requirement | Test | Status |
|---|---|---|
| QA-CSV-01 | GuardedCSV extreme limit, reject before open or bounded read | Prepared, not executed |
| QA-CSV-02 | Existing byte-boundary tests plus fixed-error integration with #4 | Pending |
## ADR-QA-01 (proposed)
Prefer documented total cap plus bounded reads; alternative: reject excessive configuration before opening. Avoid large real allocations even in regression tests. Exact cap and chunk size unresolved. No runtime changes until contract reconciliation.
## Verify
Static inspection confirms base calls read(max_bytes + 1). No local execution or CI result claimed. Branch isolated from PR #5; no merge or external publication.
