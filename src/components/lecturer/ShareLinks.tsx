"use client";
import { useEffect, useState } from "react";
import type { GroupSchedule } from "@/types/quiz";

export function ShareLinks({groups}:{groups:GroupSchedule[]}) {
  const [group,setGroup] = useState("");
  const [origin,setOrigin] = useState("");
  const [qr,setQr] = useState("");
  const [notice,setNotice] = useState("");
  useEffect(() => {setOrigin(window.location.origin);}, []);
  const selected = groups.some(g => g.id === group) ? group : "";
  const link = origin ? origin + "/sitting" + (selected ? "?" + new URLSearchParams({group:selected}).toString() : "") : "";
  useEffect(() => {
    let current = true;
    setQr("");
    if (link) void import("qrcode").then(q => q.toDataURL(link,{width:240,margin:2}))
      .then(value => {if (current) setQr(value);})
      .catch(() => {if (current) setNotice("QR code could not be generated.");});
    return () => {current = false;};
  }, [link]);
  async function copy() {
    try {await navigator.clipboard.writeText(link);setNotice("Link copied.");}
    catch {setNotice("Select and copy the link below.");}
  }
  return <section className="panel sharepanel">
    <div className="panelhead"><div><h2>Share student portal</h2>
      <p className="muted">Choose a group to prepare its portal link and QR code.</p></div></div>
    <div className="sharelayout"><div>
      <label>Group<select value={selected} onChange={e => {setGroup(e.target.value);setNotice("");}}>
        <option value="">All groups</option>{groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
      </select></label>
      <label>Student link<input value={link} readOnly onFocus={e => e.currentTarget.select()}/></label>
      <div className="actions"><button className="primary" disabled={!link} onClick={() => void copy()}>Copy link</button>
        {qr && <a className="previewlink" href={qr} download="puquiza-portal-qr.png">Download QR</a>}</div>
      {origin && /localhost|127\.0\.0\.1|\[::1\]/.test(origin) &&
        <p className="muted">This address works on this computer only. A publicly hosted portal needs a public URL.</p>}
      {notice && <p role="status">{notice}</p>}
    </div>{qr && <img className="shareqr" src={qr} width="180" height="180" alt="QR code for student portal"/>}</div>
  </section>;
}
