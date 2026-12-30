const fs = require('node:fs');

let [inputPath, outputPath] = process.argv.slice(2);
if (!inputPath) {
  const [name] = fs.readdirSync('/input');
  inputPath = '/input/' + name;
  outputPath = '/output/' + name.slice(0, -3) + '.out';
}

const input = fs.readFileSync(inputPath);
// Each of at most 500,000 lines needs at most five digits (70,000) and LF.
const output = Buffer.allocUnsafe(500_000 * 6);
let used = 0;
let fields = 1;
let quoted = false;

// LF, comma and double quote cannot occur within a multibyte UTF-8 character.
for (let i = 0; i < input.length; i++) {
  const byte = input[i];
  if (byte === 10) {
    if (fields < 10) {
      output[used++] = 48 + fields;
    } else if (fields < 100) {
      output[used++] = 48 + Math.trunc(fields / 10);
      output[used++] = 48 + fields % 10;
    } else {
      used += output.write(String(fields), used, 'ascii');
    }
    output[used++] = 10;
    fields = 1;
    quoted = false;
  } else if (byte === 34) {
    // A doubled quote toggles twice with no comma or LF between the toggles.
    quoted = !quoted;
  } else if (byte === 44 && !quoted) {
    fields++;
  }
}

fs.writeFileSync(outputPath, output.subarray(0, used));
