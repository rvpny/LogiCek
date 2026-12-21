// PreToolUse hook: melindungi file .env.local (dan .env) agar tidak dibaca,
// diedit, atau dicetak ke stdout oleh tool agen.
// File template .env.example tetap diizinkan.

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  raw += chunk;
});

process.stdin.on("end", () => {
  try {
    const payload = JSON.parse(raw || "{}");
    const toolName = payload?.toolCall?.name || "";
    const args = payload?.toolCall?.args || {};

    const protectedEnvRegex = /(?:^|[\s/"'=])\.env(?:\.(?:local|development\.local|test\.local|production\.local))?(?=$|[\s/"';&|)])/i;

    if (toolName === "read_file" || toolName === "edit_file" || toolName === "write_file") {
      const targetPath = String(args.Path || "");
      const isExample = /\.env\.example$/i.test(targetPath);
      if (!isExample && protectedEnvRegex.test(targetPath)) {
        process.stdout.write(
          JSON.stringify({
            decision: "deny",
            reason:
              "Akses ke file .env / .env.local diblokir oleh hook env-guard demi keamanan API key. Gunakan .env.example sebagai referensi.",
          })
        );
        return;
      }
    }

    if (toolName === "run_command") {
      const cmd = String(args.CommandLine || "");
      const isSafeCheck = /git\s+ls-files\s+\.env\*|grep\s+-n\s+"\\\.env"\s+\.gitignore|cp\s+\.env\.example\s+\.env\.local/i.test(
        cmd
      );
      if (!isSafeCheck && /\b(cat|head|tail|less|more|grep|awk|sed|bat|nl|node|python3?)\b/i.test(cmd) && protectedEnvRegex.test(cmd)) {
        process.stdout.write(
          JSON.stringify({
            decision: "deny",
            reason:
              "Perintah yang berpotensi membaca/mencetak isi .env / .env.local diblokir oleh hook env-guard.",
          })
        );
        return;
      }
    }

    process.stdout.write(JSON.stringify({ decision: "allow" }));
  } catch {
    // Fail open jika payload tidak dapat di-parse
    process.stdout.write(JSON.stringify({ decision: "allow" }));
  }
});
