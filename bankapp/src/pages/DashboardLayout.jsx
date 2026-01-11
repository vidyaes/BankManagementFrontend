import { Sidebar } from "@/components/ui/Sidebar";
import { Outlet } from "react-router-dom";


export function DashboardLayout({ children }) {
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <Outlet/>
        </div>
      </main>
    </div>
  )
}
