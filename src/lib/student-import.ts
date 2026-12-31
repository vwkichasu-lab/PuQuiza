import { csvHeader, parseCsv } from "./csv-import.ts";
export interface ImportedStudent {studentId: string; name: string; level: string; department: string}
export function parseStudentCsv(text: string) {
  const records = parseCsv(text), rows: ImportedStudent[] = [], errors: string[] = [];
  if (!records.length) return {rows,errors:["The CSV is empty."]};
  const headers = records[0].map(csvHeader);
  const column = (...names: string[]) => headers.findIndex(h => names.includes(h));
  const id = column("studentid","id","indexnumber"), name = column("studentname","name","fullname");
  const level = column("level","class","classlevel"), department = column("department","dept","programme","program");
  if (id < 0 || name < 0) return {rows,errors:["Include Student ID and Student Name headers."]};
  const seen = new Set<string>();
  records.slice(1).forEach((record,i) => {
    const studentId = (record[id] ?? "").trim().toUpperCase(), studentName = (record[name] ?? "").trim().toUpperCase();
    if (!/^PUIT\/[0-9]{8}$/.test(studentId) || !studentName) {errors.push("Row "+(i+2)+": enter a name and PUIT/ followed by eight digits."); return;}
    if (seen.has(studentId)) {errors.push("Row "+(i+2)+": duplicate ID "+studentId+"."); return;}
    seen.add(studentId);
    rows.push({studentId,name:studentName,level:(record[level] ?? "").trim(),department:(record[department] ?? "").trim()});
  });
  return {rows,errors};
}

