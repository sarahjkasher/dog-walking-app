import { useState } from "react";
import { useClients, useCreateClient } from "@/hooks/use-clients";
import { useDogs, useCreateDog } from "@/hooks/use-dogs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Dog, User, PlusCircle, Loader2 } from "lucide-react";

export default function ClientsDogsPage() {
  const { data: dogs, isLoading: isLoadingDogs } = useDogs();
  const createClient = useCreateClient();
  const createDog = useCreateDog();
  const { toast } = useToast();

  const [clientName, setClientName] = useState("");
  const [dogName, setDogName] = useState("");
  const [dogNotes, setDogNotes] = useState("");

  const isPending = createClient.isPending || createDog.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !dogName.trim()) {
      toast({ title: "Validation Error", description: "Client and Dog names are required.", variant: "destructive" });
      return;
    }

    try {
      // 1. Create Client
      const newClient = await createClient.mutateAsync({ name: clientName });
      
      // 2. Create Dog linked to new Client
      await createDog.mutateAsync({
        clientId: newClient.id,
        name: dogName,
        notes: dogNotes || null,
      });

      toast({
        title: "Success! 🎉",
        description: `Successfully added ${clientName} and their dog ${dogName}.`,
      });

      // Reset form
      setClientName("");
      setDogName("");
      setDogNotes("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create client and dog. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Clients & Dogs</h1>
        <p className="text-muted-foreground mt-2 text-lg">Manage your dog walking clientele and their furry friends.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* FORM SECTION */}
        <div className="lg:col-span-4 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6 sticky top-6">
            <Card className="shadow-sm border-border/50 bg-card/50 backdrop-blur">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl flex items-center gap-2">
                  <User className="w-5 h-5 text-primary" />
                  Owner Details
                </CardTitle>
                <CardDescription>Enter the primary contact's name.</CardDescription>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="e.g. John Doe"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  disabled={isPending}
                  className="bg-background"
                />
              </CardContent>
            </Card>

            <Card className="shadow-sm border-border/50 bg-card/50 backdrop-blur">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl flex items-center gap-2">
                  <Dog className="w-5 h-5 text-primary" />
                  Dog Details
                </CardTitle>
                <CardDescription>Information about the dog.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Dog's Name"
                  value={dogName}
                  onChange={(e) => setDogName(e.target.value)}
                  disabled={isPending}
                  className="bg-background"
                />
                <Textarea
                  placeholder="Notes (allergies, behavior, gate codes, etc.)"
                  value={dogNotes}
                  onChange={(e) => setDogNotes(e.target.value)}
                  disabled={isPending}
                  className="min-h-[100px] resize-none bg-background"
                />
              </CardContent>
            </Card>

            <Button 
              type="submit" 
              disabled={isPending} 
              className="w-full py-6 text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-xl transition-all"
            >
              {isPending ? (
                <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...</>
              ) : (
                <><PlusCircle className="w-5 h-5 mr-2" /> Add Client & Dog</>
              )}
            </Button>
          </form>
        </div>

        {/* LIST SECTION */}
        <div className="lg:col-span-8">
          <div className="bg-card rounded-2xl border border-border/50 shadow-sm p-6">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Dog className="w-5 h-5 text-muted-foreground" />
              Your Roster
            </h2>
            
            {isLoadingDogs ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
            ) : dogs?.length === 0 ? (
              <div className="text-center py-20 px-4 rounded-xl border border-dashed border-border bg-muted/30">
                <Dog className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground">No dogs found</h3>
                <p className="text-muted-foreground mt-1">Use the form to add your first client and dog.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dogs?.map((dog) => (
                  <div 
                    key={dog.id} 
                    className="group p-5 rounded-xl border border-border/60 bg-background/50 hover:bg-accent/30 hover:border-primary/30 hover:shadow-md transition-all duration-300 flex flex-col"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">{dog.name}</h3>
                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-1.5 mt-0.5">
                          <User className="w-3.5 h-3.5" />
                          {dog.client.name}
                        </p>
                      </div>
                      <div className="bg-primary/10 p-2 rounded-full text-primary">
                        <Dog className="w-4 h-4" />
                      </div>
                    </div>
                    {dog.notes && (
                      <p className="text-sm text-muted-foreground mt-auto bg-muted/50 p-3 rounded-lg border border-border/40 italic">
                        "{dog.notes}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
