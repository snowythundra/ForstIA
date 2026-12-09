/**
 * PC Specs - Leitor de especificacoes do PC em JavaScript / Node.js
 * Projeto Jarvis - versao Node
 *
 * Como usar:
 *  1. Instala o Node.js LTS: https://nodejs.org
 *  2. Salva esse arquivo numa pasta
 *  3. No terminal, nessa pasta: node pc_specs.js
 *
 * Nao precisa instalar nenhuma biblioteca, so usa o que ja vem no Node.
 */

const { execSync } = require("child_process");
const os = require("os");

function runPowerShell(cmd) {
  const full = `${cmd} | ConvertTo-Json -Depth 3 -Compress`;
  try {
    const out = execSync(`powershell -NoProfile -Command "${full.replace(/"/g, '\\"')}"`, {
      encoding: "utf8",
      timeout: 20000,
    }).trim();
    if (!out) return [];
    const data = JSON.parse(out);
    return Array.isArray(data) ? data : [data];
  } catch {
    return [];
  }
}

function runCmd(cmd) {
  try {
    return execSync(cmd, { encoding: "utf8", timeout: 20000 }).trim();
  } catch {
    return "";
  }
}

function gb(n) {
  const num = Number(n);
  if (!num) return "N/A";
  return `${(num / 1024 ** 3).toFixed(2)} GB`;
}

function memType(code) {
  const map = {
    20: "DDR", 21: "DDR2", 24: "DDR3", 26: "DDR4",
    27: "LPDDR", 30: "LPDDR4", 34: "DDR5", 35: "LPDDR5",
  };
  return map[code] || `Desconhecido (${code})`;
}

function section(title) {
  console.log("\n" + "=".repeat(50));
  console.log(`  ${title}`);
  console.log("=".repeat(50));
}

function main() {
  section("SISTEMA");
  console.log(`Sistema: ${os.type()} ${os.release()} (${os.arch()})`);
  console.log(`Nome do PC: ${os.hostname()}`);
  console.log(`CPUs logicos: ${os.cpus().length}`);
  console.log(`RAM total: ${gb(os.totalmem())} | livre: ${gb(os.freemem())}`);

  if (os.platform() !== "win32") {
    console.log("\nEsse script foi feito pra Windows. No Linux usa: lscpu, free -h, lspci");
    return;
  }

  section("PROCESSADOR");
  for (const cpu of runPowerShell("Get-CimInstance Win32_Processor | Select Name, NumberOfCores, NumberOfLogicalProcessors, MaxClockSpeed, Manufacturer")) {
    console.log(`Modelo: ${(cpu.Name || "").trim()}`);
    console.log(`Fabricante: ${cpu.Manufacturer}`);
    console.log(`Nucleos: ${cpu.NumberOfCores} | Threads: ${cpu.NumberOfLogicalProcessors}`);
    console.log(`Frequencia max: ${cpu.MaxClockSpeed} MHz`);
  }

  section("MEMORIA RAM - DETALHADA (pente por pente)");
  const sticks = runPowerShell("Get-CimInstance Win32_PhysicalMemory | Select Manufacturer, PartNumber, Capacity, Speed, SMBIOSMemoryType, DeviceLocator, SerialNumber");
  if (!sticks.length) {
    console.log("Nao consegui ler os pentes. Tenta rodar o terminal como Administrador.");
  }
  let total = 0;
  sticks.forEach((s, i) => {
    total += Number(s.Capacity || 0);
    console.log(`\n-- Pente ${i + 1} (${s.DeviceLocator}) --`);
    console.log(`  Fabricante: ${s.Manufacturer}`);
    console.log(`  Modelo / Part Number: ${(s.PartNumber || "").trim()}`);
    console.log(`  Capacidade: ${gb(s.Capacity)}`);
    console.log(`  Velocidade: ${s.Speed} MHz`);
    console.log(`  Tipo: ${memType(s.SMBIOSMemoryType)}`);
    console.log(`  Serial: ${s.SerialNumber}`);
  });
  if (sticks.length) {
    console.log(`\nTotal instalado: ${gb(total)} em ${sticks.length} pente(s)`);
  }

  section("PLACA-MAE");
  for (const b of runPowerShell("Get-CimInstance Win32_BaseBoard | Select Manufacturer, Product, SerialNumber")) {
    console.log(`Fabricante: ${b.Manufacturer}`);
    console.log(`Modelo: ${b.Product}`);
    console.log(`Serial: ${b.SerialNumber}`);
  }

  section("PLACA DE VIDEO (GPU)");
  for (const g of runPowerShell("Get-CimInstance Win32_VideoController | Select Name, AdapterRAM, DriverVersion")) {
    console.log(`Modelo: ${g.Name}`);
    console.log(`VRAM: ${gb(g.AdapterRAM)}`);
    console.log(`Driver: ${g.DriverVersion}`);
    console.log("---");
  }

  section("ARMAZENAMENTO");
  for (const d of runPowerShell("Get-CimInstance Win32_DiskDrive | Select Model, Size, MediaType, InterfaceType")) {
    console.log(`Modelo: ${d.Model}`);
    console.log(`Tamanho: ${gb(d.Size)} | Tipo: ${d.MediaType} | Conexao: ${d.InterfaceType}`);
    console.log("---");
  }
  for (const d of runPowerShell('Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" | Select DeviceID, Size, FreeSpace')) {
    console.log(`Disco ${d.DeviceID} ${gb(d.Size)} total, ${gb(d.FreeSpace)} livres`);
  }

  section("REDE - MAC (vai precisar pro Wake-on-LAN depois)");
  console.log(runCmd("getmac /v /fo list"));

  console.log("\nPronto! Copia essa saida e me manda que eu te digo se ta bom e qual memoria comprar se for upgrade.");
}

main();
