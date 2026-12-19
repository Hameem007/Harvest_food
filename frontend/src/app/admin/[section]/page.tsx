"use client";
import { use } from "react";
import { notFound } from "next/navigation";
import { AdminShell, SECTIONS, SectionTable } from "@/components/admin";
import { titleCase } from "@/lib/api";
export default function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = use(params);
  if (!SECTIONS.includes(section)) notFound();
  return <AdminShell title={titleCase(section)}><SectionTable section={section} /></AdminShell>;
}
