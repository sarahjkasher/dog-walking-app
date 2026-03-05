import { useState, useMemo } from "react";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";
import { useClients } from "@/hooks/use-clients";
import { useLogs } from "@/hooks/use-logs";
import { Receipt, Calendar as CalendarIcon, Filter, DollarSign, Loader2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

export default function InvoicesPage() {
  const { data: clients, isLoading: isLoadingClients } = useClients();
  
  const [clientId, setClientId] = useState<string>("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  // Construct filters for hook
  const filters = useMemo(() => {
    return {
      clientId: clientId !== "all" ? clientId : undefined,
      startDate: dateRange?.from?.toISOString(),
      endDate: dateRange?.to?.toISOString(),
    };
  }, [clientId, dateRange]);

  const { data: logs, isLoading: isLoadingLogs } = useLogs(filters);

  const totalSum = useMemo(() => {
    if (!logs) return 0;
    return logs.reduce((sum, log) => sum + parseFloat(log.cost), 0);
  }, [logs]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Invoices & Reports</h1>
          <p className="text-muted-foreground mt-2 text-lg">Filter activity logs and generate balance summaries.</p>
        </div>
        
        {/* Massive Total Card */}
        <div className="bg-primary text-primary-foreground px-6 py-4 rounded-2xl shadow-xl shadow-primary/20 flex items-center gap-4">
          <div className="bg-white/20 p-3 rounded-full">
            <DollarSign className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-primary-foreground/80 font-medium text-sm uppercase tracking-wider">Total Due</p>
            <p className="text-3xl font-display font-bold">${totalSum.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card className="border-border/60 shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-6 items-end">
            <div className="space-y-3 flex-1">
              <Label className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Filter by Client
              </Label>
              <Select value={clientId} onValueChange={setClientId} disabled={isLoadingClients}>
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="All Clients" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="font-semibold">All Clients</SelectItem>
                  {clients?.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3 flex-1">
              <Label className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                <CalendarIcon className="w-4 h-4" />
                Date Range
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full h-11 justify-start text-left font-normal",
                      !dateRange && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-3 h-4 w-4" />
                    {dateRange?.from ? (
                      dateRange.to ? (
                        <>
                          {format(dateRange.from, "MMM dd, yyyy")} <ArrowRight className="mx-2 w-3 h-3" /> {format(dateRange.to, "MMM dd, yyyy")}
                        </>
                      ) : (
                        format(dateRange.from, "MMM dd, yyyy")
                      )
                    ) : (
                      <span>Pick a date range</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={dateRange?.from}
                    selected={dateRange}
                    onSelect={setDateRange}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
            </div>
            
            <Button 
              variant="secondary" 
              className="h-11 px-6" 
              onClick={() => { setClientId("all"); setDateRange(undefined); }}
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card className="border-border/60 shadow-sm overflow-hidden">
        <CardHeader className="bg-muted/30 border-b border-border/50">
          <CardTitle className="text-lg flex items-center gap-2">
            <Receipt className="w-5 h-5 text-primary" />
            Activity Statement
          </CardTitle>
          <CardDescription>
            Showing {logs?.length || 0} recorded sessions based on your filters.
          </CardDescription>
        </CardHeader>
        <div className="p-0">
          <Table>
            <TableHeader className="bg-background">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[150px] font-semibold">Date</TableHead>
                <TableHead className="font-semibold">Client / Dog</TableHead>
                <TableHead className="font-semibold">Service Details</TableHead>
                <TableHead className="text-right font-semibold w-[150px]">Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingLogs ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : logs?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                    No activity logs found for the selected filters.
                  </TableCell>
                </TableRow>
              ) : (
                logs?.map((log) => (
                  <TableRow key={log.id} className="group">
                    <TableCell className="font-medium text-muted-foreground">
                      {format(new Date(log.date), "MMM dd, yyyy")}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-semibold text-foreground">{log.dog.client.name}</span>
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          ↳ {log.dog.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1 items-start">
                        <Badge variant="secondary" className="font-medium bg-secondary text-secondary-foreground hover:bg-secondary">
                          {log.service}
                        </Badge>
                        <span className="text-xs text-muted-foreground ml-1">
                          {log.duration} {parseFloat(log.duration) === 1 ? 'Hour' : 'Hours'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-display font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                      ${parseFloat(log.cost).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
