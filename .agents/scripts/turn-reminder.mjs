// PreInvocation hook: menyuntikkan pengingat ringkas aturan proyek LogiCek
// sekali di awal setiap giliran (invocationNum === 0).

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  raw += chunk;
});

process.stdin.on("end", () => {
  try {
    const payload = JSON.parse(raw || "{}");
    const invocationNum = Number(payload?.invocationNum ?? -1);

    if (invocationNum !== 0) {
      process.stdout.write(JSON.stringify({}));
      return;
    }

    process.stdout.write(
      JSON.stringify({
        injectSteps: [
          {
            systemMessage: {
              systemMessage:
                "Pengingat LogiCek: pertahankan fallacyType sebagai enum 15 nilai resmi + category konsisten di Zod, labeli overallScore/confidence sebagai estimasi, jangan pernah menyentuh atau mencetak .env.local, dan verifikasi perubahan kode dengan npm run test, typecheck, lint, serta build.",
            },
          },
        ],
        terminationBehavior: "",
      })
    );
  } catch {
    process.stdout.write(JSON.stringify({}));
  }
});
