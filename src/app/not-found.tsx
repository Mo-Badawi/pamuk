"use client";

import Link from "next/link";
import { Sarman } from "@/components/ui/Sarman";
import { useT } from "@/i18n";

export default function NotFound() {
  const { t } = useT();
  return (
    <div className="paper page-panel grid place-items-center p-6 text-center">
      <div className="card max-w-md p-8">
        <Sarman mood="think" size={140} className="mx-auto" />
        <h1 className="h-display mt-4 text-3xl">{t("notFound.title")}</h1>
        <p className="mt-2 text-muted">{t("notFound.body")}</p>
        <Link href="/" className="btn-primary mt-6">
          {t("notFound.home")}
        </Link>
      </div>
    </div>
  );
}
