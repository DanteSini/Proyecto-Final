"use client";

import ProtectedLayout from "@/components/ProtectedLayout";

export default function ProtectedSectionLayout({ children }) {
  return <ProtectedLayout>{children}</ProtectedLayout>;
}
