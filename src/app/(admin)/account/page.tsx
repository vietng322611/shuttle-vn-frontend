import type { Metadata } from "next";
import AccountClient from "./AccountClient";

export const metadata: Metadata = {
  title: "Hồ sơ cá nhân",
};

export default function AdminAccountPage() {
  return <AccountClient />;
}

