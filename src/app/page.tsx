import { LecturerWorkspace } from "@/components/lecturer/LecturerWorkspace";
import { HostedWorkspace } from "@/components/HostedWorkspace";
export default function Home() {
  return process.env.VERCEL ? <HostedWorkspace/> : <LecturerWorkspace/>;
}
