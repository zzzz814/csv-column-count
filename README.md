[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/zzzz814/csv-column-count/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/zzzz814/csv-column-count/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)

# CSV column count

Built for the make.fun **CSV column count — first to pass** bounty. Each LF ends a line. The answer is one plus the number of commas outside double quotes. Even an empty line has one field. Quotes can start anywhere, and each new line starts outside quotes.

## Run

Use Node.js 22. Only built-in modules are needed.

```sh
node main.ts
```

The grader puts one file in `/input/<id>.in`. The program writes one decimal count per line to `/output/<id>.out`, including the final LF. Both paths are independent of the working directory.

For local files, run `node main.ts sample.in sample.out`. With the unpacked kit under `../kit/`, run `node bench.mjs` to check the examples and generated cases and time whole Node processes.
