import config from "@payload-config";
import { siteFontVariables } from "@/app/fonts/site-fonts";
import "@fontsource/ubuntu/latin-400.css";
import "@fontsource/ubuntu/latin-500.css";
import "@fontsource/ubuntu/latin-700.css";
import "@payloadcms/next/css";
import "./custom.scss";
import type { ServerFunctionClient } from "payload";
import { handleServerFunctions, RootLayout } from "@payloadcms/next/layouts";
import { importMap } from "./admin/importMap.js";

const serverFunction: ServerFunctionClient = async (args) => {
  "use server";
  return handleServerFunctions({ ...args, config, importMap });
};

export default function PayloadRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
      {/* Makes the website's fonts available, so text styled in the editor
          shows in its real font. A font is downloaded only when used. */}
      <div className={siteFontVariables} style={{ display: "contents" }}>
        {children}
      </div>
    </RootLayout>
  );
}