import { Link, useLocation } from "wouter";
import { Users, PenTool, Receipt, Dog } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export function AppSidebar() {
  const [location] = useLocation();

  const items = [
    { title: "Clients & Dogs", url: "/", icon: Users },
    { title: "Log Activity", url: "/log-activity", icon: PenTool },
    { title: "Invoices", url: "/invoices", icon: Receipt },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="p-4 flex flex-row items-center gap-2 border-b border-border/50">
        <div className="bg-primary/10 p-2 rounded-xl text-primary">
          <Dog className="w-6 h-6" />
        </div>
        <div className="font-display font-bold text-lg text-foreground tracking-tight">
          Dog Walker Pro
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="font-medium text-xs uppercase tracking-wider text-muted-foreground mt-4">
            Management
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="mt-2 space-y-1">
              {items.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive} 
                      className={`
                        transition-all duration-200 px-3 py-5 rounded-lg
                        ${isActive 
                          ? "bg-primary/10 text-primary font-medium shadow-sm shadow-primary/5" 
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }
                      `}
                    >
                      <Link href={item.url}>
                        <item.icon className={`w-5 h-5 ${isActive ? "text-primary" : ""}`} />
                        <span className="text-[15px]">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
