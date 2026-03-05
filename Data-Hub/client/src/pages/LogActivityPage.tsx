import { useState, useMemo } from "react";
import { format } from "date-fns";
import { useDogs } from "@/hooks/use-dogs";
import { useCreateLog } from "@/hooks/use-logs";
import { useToast } from "@/hooks/use-toast";
import { CalendarIcon, Clock, CheckCircle2, DollarSign, PenTool, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";

const SERVICES = ["🐕 Dog Walking", "🌳 Drop-in Visit", "☀️ Daycare", "🌙 Boarding"];

// Pricing Logic as specified
const calculateCost = (service: string, duration: number): number => {
  switch (service) {
    case "🐕 Dog Walking":
      return duration <= 0.5 ? 15.0 : 24.0;
    case "🌳 Drop-in Visit":
      if (duration <= 0.5) return 13.0;
      if (duration <= 1.0) return 21.0;
      if (duration <= 1.5) return 28.0;
      if (duration <= 2.0) return 30.0;
      return 30.0 + ((duration - 2.0) * 10.0);
    case "☀️ Daycare":
      return 35.0;
    case "🌙 Boarding":
      return 45.0;
    default:
      return 0;
  }
};

export default function LogActivityPage() {
  const { data: dogs, isLoading: isLoadingDogs } = useDogs();
  const createLog = useCreateLog();
  const { toast } = useToast();

  const [dogId, setDogId] = useState<string>("");
  const [service, setService] = useState<string>(SERVICES[0]);
  const [durationStr, setDurationStr] = useState<string>("0.5");
  const [customPrice, setCustomPrice] = useState<string>("");
  const [date, setDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [dropOffTime, setDropOffTime] = useState<string>("09:00");
  const [pickUpTime, setPickUpTime] = useState<string>("17:00");

  const duration = parseFloat(durationStr) || 0;
  
  const estimatedCost = useMemo(() => {
    if (customPrice !== "" && !isNaN(parseFloat(customPrice))) {
      return parseFloat(customPrice);
    }
    
    if (service === "🌙 Boarding") {
      const start = new Date(date);
      const end = new Date(endDate);
      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
      
      let baseCost = diffDays * 45.0;
      
      const dropOff = new Date(`2000-01-01T${dropOffTime}`);
      const pickUp = new Date(`2000-01-01T${pickUpTime}`);
      const hoursDiff = (pickUp.getTime() - dropOff.getTime()) / (1000 * 60 * 60);
      
      if (hoursDiff > 8) {
        baseCost += 45.0;
      } else if (hoursDiff > 2) {
        baseCost += 45.0 * 0.5;
      }
      
      return baseCost;
    }
    
    return calculateCost(service, duration);
  }, [service, duration, customPrice, date, endDate, dropOffTime, pickUpTime]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dogId) {
      toast({ title: "Missing Information", description: "Please select a dog.", variant: "destructive" });
      return;
    }

    try {
      const finalCost = estimatedCost;
      
      if (service === "🌙 Boarding") {
        const start = new Date(date);
        const end = new Date(endDate);
        start.setHours(0, 0, 0, 0);
        end.setHours(0, 0, 0, 0);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
        
        for (let i = 0; i < diffDays; i++) {
          const entryDate = new Date(date);
          entryDate.setDate(entryDate.getDate() + i);
          
          await createLog.mutateAsync({
            dogId: parseInt(dogId, 10),
            service,
            duration: "1.0",
            cost: (45.0).toString(),
            date: entryDate.toISOString(),
          });
        }
        
        const dropOff = new Date(`2000-01-01T${dropOffTime}`);
        const pickUp = new Date(`2000-01-01T${pickUpTime}`);
        const hoursDiff = (pickUp.getTime() - dropOff.getTime()) / (1000 * 60 * 60);
        
        if (hoursDiff > 2) {
          const extraFee = hoursDiff > 8 ? 45.0 : 22.5;
          await createLog.mutateAsync({
            dogId: parseInt(dogId, 10),
            service: "🌙 Boarding (Late Pick-up)",
            duration: hoursDiff.toFixed(1),
            cost: extraFee.toString(),
            date: endDate.toISOString(),
          });
        }
      } else {
        await createLog.mutateAsync({
          dogId: parseInt(dogId, 10),
          service,
          duration: duration.toString(),
          cost: finalCost.toString(),
          date: date.toISOString(),
        });
      }

      toast({
        title: "Activity Logged!",
        description: `Successfully logged ${service} for $${finalCost.toFixed(2)}.`,
      });

      setDogId("");
      setDurationStr(service === "🐕 Dog Walking" ? "0.5" : "1.0");
      setCustomPrice("");
    } catch (err) {
      toast({ title: "Error", description: "Failed to log activity.", variant: "destructive" });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Log Activity</h1>
        <p className="text-muted-foreground mt-2 text-lg">Record a completed service and automatically calculate costs.</p>
      </div>

      <Card className="shadow-lg border-border/60 bg-card overflow-hidden">
        <div className="h-2 w-full bg-gradient-to-r from-primary via-indigo-400 to-purple-400" />
        <CardHeader className="pb-6 pt-8 px-8">
          <CardTitle className="text-2xl flex items-center gap-2">
            <PenTool className="w-6 h-6 text-primary" />
            Session Details
          </CardTitle>
          <CardDescription className="text-base">Fill out the form below to add a new record.</CardDescription>
        </CardHeader>
        <CardContent className="px-8 pb-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Dog Selection */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Select Dog</Label>
                <Select value={dogId} onValueChange={setDogId} disabled={isLoadingDogs}>
                  <SelectTrigger className="h-12 bg-background text-base">
                    <SelectValue placeholder={isLoadingDogs ? "Loading dogs..." : "Select a dog..."} />
                  </SelectTrigger>
                  <SelectContent>
                    {dogs?.map((dog) => (
                      <SelectItem key={dog.id} value={dog.id.toString()} className="text-base py-3">
                        <span className="font-medium">{dog.name}</span>{" "}
                        <span className="text-muted-foreground">({dog.client.name})</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date Selection */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">{service === "🌙 Boarding" ? "Start Date" : "Date"}</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full h-12 justify-start text-left font-normal text-base bg-background",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-3 h-5 w-5 text-primary" />
                      {date ? format(date, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={(d) => d && setDate(d)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {service === "🌙 Boarding" && (
                <div className="space-y-3">
                  <Label className="text-base font-semibold">End Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full h-12 justify-start text-left font-normal text-base bg-background",
                          !endDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-3 h-5 w-5 text-primary" />
                        {endDate ? format(endDate, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={(d) => d && setEndDate(d)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              )}

              {/* Time Inputs for Boarding and Daycare */}
              {(service === "🌙 Boarding" || service === "☀️ Daycare") && (
                <>
                  <div className="space-y-3">
                    <Label className="text-base font-semibold">Drop-off Time</Label>
                    <Input
                      type="time"
                      value={dropOffTime}
                      onChange={(e) => setDropOffTime(e.target.value)}
                      className="h-12 bg-background text-base"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-base font-semibold">Pick-up Time</Label>
                    <Input
                      type="time"
                      value={pickUpTime}
                      onChange={(e) => setPickUpTime(e.target.value)}
                      className="h-12 bg-background text-base"
                    />
                  </div>
                </>
              )}

              {/* Service Selection */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Service Type</Label>
                <Select value={service} onValueChange={(val) => {
                  setService(val);
                  if (val === "🌙 Boarding") {
                    setDurationStr("1.0");
                  } else if (val === "🐕 Dog Walking") {
                    setDurationStr("0.5");
                  }
                }}>
                  <SelectTrigger className="h-12 bg-background text-base">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SERVICES.map((s) => (
                      <SelectItem key={s} value={s} className="text-base py-3">{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Duration Input - Hidden for Boarding as it uses dates/times now */}
              {service !== "🌙 Boarding" && (
                <div className="space-y-3">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    Duration (Hours)
                  </Label>
                  <Input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={durationStr}
                    onChange={(e) => setDurationStr(e.target.value)}
                    className="h-12 bg-background text-base"
                  />
                </div>
              )}

              {/* Custom Price Input */}
              <div className="space-y-3">
                <Label className="text-base font-semibold flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                  Custom Price (Optional)
                </Label>
                <Input
                  type="number"
                  placeholder="Leave empty for auto-price"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  className="h-12 bg-background text-base"
                />
              </div>
            </div>

            {/* Cost Preview */}
            <div className="mt-8 p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-indigo-500/5 border border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="bg-background p-4 rounded-full shadow-sm">
                  <DollarSign className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-bold tracking-wider text-muted-foreground uppercase">
                    {customPrice ? "Manual Price" : "Calculated Cost"}
                  </p>
                  <p className="text-4xl font-display font-extrabold text-foreground tracking-tight mt-1">
                    ${estimatedCost.toFixed(2)}
                  </p>
                </div>
              </div>
              <Button 
                type="submit" 
                size="lg" 
                disabled={createLog.isPending}
                className="w-full sm:w-auto h-14 px-8 text-lg font-bold shadow-xl shadow-primary/25 hover:-translate-y-0.5 transition-all"
              >
                {createLog.isPending ? (
                  <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Processing...</>
                ) : (
                  <><CheckCircle2 className="w-5 h-5 mr-2" /> Save Record</>
                )}
              </Button>
            </div>
            
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
