# u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/zetinhere/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/zetinhere/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Single-pass bulk IBAN mod-97 validator in Node: adjacent alphanumeric
pairs consumed in one step, remainder reduced only past 8e11 (still exact
below 2^53), no BigInt, no regex, no per-line allocation, answers written
into one preallocated buffer, and GC/recompilation kept off background
threads so their CPU does not count against the run.

## Run it

```sh
node main.ts
```

Reads the one `/input/<id>.in` file (or `$MAKEFUN_INPUT_DIR`) and writes
`/output/<id>.out` (or `$MAKEFUN_OUTPUT_DIR`), one `CC VALID` /
`CC INVALID` / `XX INVALID` line per input line.

---

<sub>Entered in make.fun's “Fastest Bulk IBAN Checksum Validator in Node” bounty.</sub>
