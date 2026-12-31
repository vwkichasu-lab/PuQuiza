import { LecturerWorkspace } from "@/components/lecturer/LecturerWorkspace";
import { HostedPreviewNotice } from "@/components/HostedPreviewNotice";
export default function Home() {
  return process.env.VERCEL ? <HostedPreviewNotice/> : <LecturerWorkspace/>;
}
