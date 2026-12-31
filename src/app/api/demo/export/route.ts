import ExcelJS from "exceljs";
import { getWorkspace, listResults } from "@/lib/demo-service";
import { displayAnswer } from "@/lib/demo-client";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  if (process.env.PUIT_LOCAL_DEMO !== "1" || process.env.VERCEL)
    return Response.json({error:"Local demonstration is disabled."}, {status:503});
  const url = new URL(request.url);
  const format = url.searchParams.get("format");
  if (format !== "csv" && format !== "xlsx") return Response.json({error:"Choose csv or xlsx."}, {status:400});
  const group = url.searchParams.get("group");
  const workspace = await getWorkspace();
  const all = await listResults();
  const status = url.searchParams.get("status"), search = url.searchParams.get("search")?.toLowerCase() ?? "";
  const sort = url.searchParams.get("sort");
  const rows = all.filter(r => (!group || r.group === group) && (!status || r.status === status) &&
    (r.studentId + " " + r.name).toLowerCase().includes(search))
    .sort((a,b) => sort === "score" ? (b.result?.weightedScore ?? -1) - (a.result?.weightedScore ?? -1)
      : sort === "name" ? a.name.localeCompare(b.name) : b.started.localeCompare(a.started));
  const ids = [...new Set([...(workspace.exam?.questions ?? []).map(q => q.id), ...rows.flatMap(r => r.questions.map(q => q.id))])];
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Results");
  sheet.addRow(["Student ID", "Name", "Group", "Started UTC", "Submitted UTC", "Score", "Percentage", "Status", "Reason",
    ...ids.map((_, i) => `Q${i+1}`), "Assessment", "Weight (%)", "Weighted mark", "Rank"]);
  for (const r of rows) sheet.addRow([r.studentId, r.name, r.group, r.started, r.submitted ?? "",
    r.result?.earned ?? "", r.result?.percentage ?? "", r.status, r.reason,
    ...ids.map(id => displayAnswer(r,id)), r.result?.assessmentType ?? "",r.result?.weight ?? "",
    r.result?.weightedScore ?? "",r.ranking?.rank ?? ""]);
  sheet.views = [{state:"frozen", xSplit:2, ySplit:1}];
  sheet.getRow(1).font = {bold:true};
  sheet.columns.forEach(c => {c.width = 18;});
  const summary = workbook.addWorksheet("Summary");
  const scores = rows.flatMap(r => r.result ? [r.result.earned] : []);
  summary.addRows([["Metric","Value"], ["Registered",workspace.roster.length], ["Started",rows.length],
    ["Submitted",rows.filter(r => r.status === "submitted").length],
    ["Absent",group ? "" : workspace.roster.filter(id => !all.some(r => r.studentId === id)).length],
    ["Average",scores.length ? scores.reduce((a,b) => a+b,0)/scores.length : ""],
    ["Highest",scores.length ? Math.max(...scores) : ""], ["Lowest",scores.length ? Math.min(...scores) : ""]]);
  summary.getRow(1).font = {bold:true}; summary.columns.forEach(c => {c.width = 22;});
  const buffer = format === "csv" ? await workbook.csv.writeBuffer({sheetName:"Results"}) : await workbook.xlsx.writeBuffer();
  return new Response(new Uint8Array(buffer as ArrayBuffer), {headers: {
    "Content-Type": format === "csv" ? "text/csv; charset=utf-8" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "Content-Disposition": `attachment; filename="puit-results.${format}"`
  }});
}
