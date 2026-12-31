import type { Metadata } from "next";
import { ImportView } from "./import-client";
import { redirect } from "next/navigation";
import { isMirrorReadOnly } from "../runtime-mode";
import { isPasswordAuthenticated } from "../password-auth";
import { LoginView } from "../login-client";

export const metadata: Metadata = {
  title: "匯入課文",
  description: "由檔案、網址或貼上文字匯入日文歌曲學習課文。",
};

export default async function ImportPage() {
  if (isMirrorReadOnly()) redirect("/");
  if (!(await isPasswordAuthenticated())) return <LoginView returnTo="/import" />;
  return <ImportView />;
}
