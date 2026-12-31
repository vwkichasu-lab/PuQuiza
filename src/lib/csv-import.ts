export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  const input = text.replace(/^\uFEFF/, "");
  for (let i=0;i<input.length;i++) {
    const c = input[i];
    if (c === '"') {
      if (quoted && input[i+1] === '"') {cell += '"'; i++;}
      else if (quoted || !cell) quoted = !quoted;
      else cell += c;
    } else if (!quoted && c === ",") {row.push(cell); cell = "";}
    else if (!quoted && (c === "\n" || c === "\r")) {
      if (c === "\r" && input[i+1] === "\n") i++;
      row.push(cell); if (row.some(v => v.trim())) rows.push(row);
      row = []; cell = "";
    } else cell += c;
  }
  if (quoted) throw new Error("A quoted CSV field was not closed.");
  row.push(cell); if (row.some(v => v.trim())) rows.push(row);
  return rows;
}
export const csvHeader = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g,"");
export function downloadCsv(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text],{type:"text/csv;charset=utf-8"}));
  const link = document.createElement("a"); link.href = url; link.download = name; link.click();
  URL.revokeObjectURL(url);
}

