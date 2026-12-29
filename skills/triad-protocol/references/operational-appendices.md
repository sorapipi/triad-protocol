# Operational Appendices (Optional Field Playbooks)

Load this reference when operating Triad Protocol alongside an external 24×7 cloud agent or when verifying hash-locked fixtures on Windows repositories.

---

## Appendix A — External 24×7 Cloud Single-Primary Agent Isolation

When an external always-on cloud agent (for example, a background research scout or scheduled monitor) feeds ideas, summaries, or drafts into a local Triad `<workspace>`:

1. **Module-Scoped Thread Naming**:
   - Prefix every independent cloud workstream with `[Module: <Name>]` (e.g., `[Module: OSS-Scout]`, `[Module: Lit-Watch]`) so unrelated cloud tracks never cross-contaminate one another or local implementation threads.
2. **One-Way `UNVERIFIED` Inbox Flow**:
   - External cloud outputs MUST land in a dedicated **one-way inbox** (outside `<project>` code and outside `LEDGER.md`), explicitly tagged `UNVERIFIED` at the top of each artifact.
   - Cloud agents MUST NOT write directly into `.triad/LEDGER.md`, `.triad/HANDOFF.md`, or `<project>` source directories.
   - Any fact, benchmark, citation, or patch suggestion imported from the `UNVERIFIED` inbox enters the Triad loop strictly as `PARAPHRASE (Reported)` until a local agent reproduces and measures it directly (`FACT (Measured)`).

---

## Appendix B — Windows `core.autocrlf=true` & `.gitattributes` `-text` Locking

On Windows machines with `core.autocrlf=true`, Git automatically translates `LF` ↔ `CRLF` on checkout and commit. For read-only data snapshots, golden outputs, or test fixtures whose integrity is verified by registered **byte counts or SHA-256 hashes**, silent line-ending conversion causes spurious hash mismatches across Windows and Linux/macOS CI runners.

1. **Lock Hash-Registered Directories in `.gitattributes`**:
   Add `-text` rules in the repository root `.gitattributes` so Git preserves exact bytes verbatim:
   ```gitattributes
   # Preserve exact bytes for hash-registered snapshots, read-only archives, and test fixtures
   snapshots/** -text
   fixtures/** -text
   tests/golden/** -text
   ```
2. **Verify & Re-Normalize Existing Files**:
   - Check effective attributes on a target file:
     ```bash
     git check-attr text -- fixtures/sample.dat
     ```
     Expected output: `fixtures/sample.dat: text: unset`.
   - If existing tracked files were previously normalized, re-normalize in a clean authorized commit:
     ```bash
     git add --renormalize .
     ```
3. **Rule of Thumb**: Whenever an `ACCEPTED_WITH_FOLLOW_UP` verdict or fixture registry records an expected byte count / SHA-256 digest, confirm the target path is protected from CRLF drift before comparing hashes.
