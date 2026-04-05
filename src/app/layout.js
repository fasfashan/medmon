import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import PageHeader from "@/components/PageHeader";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata = {
  title: "MediaMon – Media Monitoring Dashboard",
  description: "Dashboard monitoring media dan sentimen berita Indonesia",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${inter.variable} h-full`}>
      <body className={`${inter.className} flex h-full bg-gray-50`}>
        <Sidebar />
        <div className="flex flex-col flex-1 overflow-auto">
          <PageHeader />
          <main className="flex-1 bg-[#F8F8F8]">{children}</main>
        </div>
      </body>
    </html>
  );
}
