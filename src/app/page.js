"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { storage } from "@/lib/storage";

function Badge({ label, variant }) {
  const styles = {
    live: "bg-[#ecfdf3] text-[#027a48]",
    error: "bg-[#fef3f2] text-[#b42318]",
    warning: "bg-[#fffaeb] text-[#b54708] w-full justify-center",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium leading-4.5 ${styles[variant]}`}>
      {label}
    </span>
  );
}

function ChevronRight() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5 shrink-0">
      <path d="M7.5 5l5 5-5 5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function DashboardPage() {
  const [proyek, setProyek] = useState([]);
  const [stats, setStats] = useState({ aktif: 0, totalArtikel: 0, queueTotal: 0 });
  const [crawlerRows, setCrawlerRows] = useState([]);
  const [queueItems, setQueueItems] = useState([]);

  useEffect(() => {
    const projects = storage.getProyek();
    const today = new Date().toISOString().slice(0, 10);

    let totalArtikel = 0;
    let queueTotal = 0;
    const rows = [];
    const qItems = [];

    projects.forEach((p) => {
      const approved = storage.getApprovedArticles(p.id);
      const queue = storage.getScrapeResults(p.id);
      const hariIni = approved.filter((a) => a.approvedAt?.startsWith(today)).length;

      totalArtikel += approved.length;
      queueTotal += queue.length;

      rows.push({
        id: p.id,
        project: p.nama,
        status: p.status === "aktif" ? "Live" : "Pause",
        hariIni,
        totalArtikel: approved.length,
      });

      if (queue.length > 0) {
        qItems.push({ id: p.id, name: p.nama, count: queue.length });
      }
    });

    const aktif = projects.filter((p) => p.status === "aktif").length;

    setProyek(projects);
    setStats({ aktif, totalArtikel, queueTotal });
    setCrawlerRows(rows);
    setQueueItems(qItems);
  }, []);

  const metrics = [
    { label: "Proyek aktif", value: stats.aktif.toString(), sub: `${proyek.length} total proyek` },
    { label: "Total Artikel", value: stats.totalArtikel.toLocaleString("id-ID"), sub: "Artikel terverifikasi", change: stats.totalArtikel > 0 ? "up" : null, valueColor: "text-[#027a48]" },
    { label: "Review queue", value: stats.queueTotal.toString(), sub: "Menunggu review", valueColor: "text-[#b54708]" },
  ];

  return (
    <div className="flex flex-col gap-8 py-8 min-h-full">
      {/* Metric cards */}
      <div className="px-8">
        <div className="grid grid-cols-3 gap-6">
          {metrics.map((m) => (
            <div key={m.label} className="bg-white border border-[#e9eaeb] rounded-lg p-6 shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] flex flex-col gap-6">
              <p className="text-base font-semibold text-[#181d27] leading-6">{m.label}</p>
              <div className="flex flex-col gap-4">
                <p className={`text-[36px] font-semibold tracking-[-0.72px] leading-11 ${m.valueColor ?? "text-[#181d27]"}`}>
                  {m.value}
                </p>
                <div className="flex items-center gap-1">
                  {m.change === "up" && (
                    <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5 shrink-0">
                      <path d="M10 4v12M4 10l6-6 6 6" stroke="#027a48" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  <p className={`text-sm font-medium leading-5 ${m.change === "up" ? "text-[#027a48]" : "text-[#535862]"}`}>
                    {m.sub}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom section */}
      <div className="flex gap-6 px-8">
        {/* Crawler table */}
        <div className="flex flex-col gap-6 flex-[1.8_0_0] min-w-0">
          <div className="flex items-center justify-between">
            <p className="text-base font-medium text-[#181d27]">Status crawler per project</p>
            <Link href="/proyek" className="flex items-center gap-2 text-sm font-semibold text-[#535862] hover:text-[#181d27] transition-colors">
              Lihat semua
              <ChevronRight />
            </Link>
          </div>
          <div className="bg-white border border-[#e9eaeb] rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-white border-b border-[#e9eaeb]">
                  {["Project", "Status", "Total Artikel", "Hari ini"].map((h) => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-medium text-[#535862] leading-4.5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {crawlerRows.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-sm text-[#717680]">Belum ada proyek</td>
                  </tr>
                ) : (
                  crawlerRows.map((row, i) => (
                    <tr key={row.id} className={`border-b border-[#e9eaeb] last:border-0 ${i % 2 === 0 ? "bg-[#fafafa]" : "bg-white"}`}>
                      <td className="px-6 py-4 text-sm font-medium text-[#181d27] leading-5">
                        <Link href={`/proyek/${row.id}`} className="hover:text-[#f97587] hover:underline transition-colors">
                          {row.project}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <Badge label={row.status} variant={row.status === "Live" ? "live" : "error"} />
                      </td>
                      <td className="px-6 py-4 text-sm text-[#535862] leading-5">{row.totalArtikel.toLocaleString("id-ID")}</td>
                      <td className="px-6 py-4 text-sm text-[#535862] leading-5">{row.hariIni} artikel</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right panel */}
        <div className="flex flex-col gap-6 flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <p className="text-base font-medium text-[#181d27]">Review queue</p>
            <Link href="/review-queue" className="flex items-center gap-2 text-sm font-semibold text-[#535862] hover:text-[#181d27] transition-colors">
              Buka queue
              <ChevronRight />
            </Link>
          </div>

          <div className="bg-white border border-[#e9eaeb] rounded-lg p-6 flex flex-col gap-6">
            {queueItems.length === 0 ? (
              <p className="text-sm text-[#717680] text-center py-2">Tidak ada artikel pending</p>
            ) : (
              <>
                <div className="flex flex-col gap-3">
                  {queueItems.map((item, i) => (
                    <div key={item.id}>
                      <div className="flex items-center justify-between text-sm leading-5">
                        <Link href={`/review-queue/${item.id}`} className="font-medium text-[#181d27] hover:text-[#f97587] hover:underline transition-colors">
                          {item.name}
                        </Link>
                        <span className="text-[#535862]">{item.count} Artikel</span>
                      </div>
                      {i < queueItems.length - 1 && <div className="mt-3 border-t border-[#e9eaeb]" />}
                    </div>
                  ))}
                </div>
                {stats.queueTotal > 0 && (
                  <Badge label={`Review ${stats.queueTotal} Artikel Menunggu`} variant="warning" />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
