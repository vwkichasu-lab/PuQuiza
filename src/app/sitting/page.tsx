import { Sitting } from "./Sitting";
import { getWorkspace } from "@/lib/demo-service";
import { HostedPreviewNotice } from "@/components/HostedPreviewNotice";
export const dynamic = "force-dynamic";
export default async function SittingPage({searchParams}: {searchParams:Promise<{group?:string}>}) {
  if (process.env.VERCEL) return <HostedPreviewNotice/>;
  const {group} = await searchParams;
  const workspace = process.env.PUIT_LOCAL_DEMO === "1" && !process.env.VERCEL ? await getWorkspace() : undefined;
  const groupName = workspace?.groups.find(g => g.id === group)?.name;
  return <Sitting entryTheme={workspace?.published?.theme ?? workspace?.theme}
    entryTitle={workspace?.published?.exam.title} groupName={groupName}/>;
}
