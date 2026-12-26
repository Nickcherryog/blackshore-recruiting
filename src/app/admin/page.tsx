import type { Metadata } from "next";
import { AdminApp } from "@/components/AdminApp";

export const metadata: Metadata = {
  title: "Applicant pipeline | Blackshore Financial",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminApp />;
}
