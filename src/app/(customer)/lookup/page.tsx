import type { Metadata } from "next";
import LookupClient from "./LookupClient";

export const metadata: Metadata = { title: "Tra cứu đơn đặt sân" };

export default function LookupPage() {
  return <LookupClient />;
}
