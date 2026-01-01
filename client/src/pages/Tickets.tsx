import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useTickets, useCreateTicket, useUpdateTicket } from "@/hooks/use-tickets";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Search, Tag } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { insertTicketSchema, type InsertTicket } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function Tickets() {
  const [search, setSearch] = useState("");
  const { data: tickets, isLoading } = useTickets({ search });
  const updateTicket = useUpdateTicket();

  const handleStatusChange = (id: number, status: string) => {
    updateTicket.mutate({ id, status });
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Ticket Sales</h1>
          <p className="text-muted-foreground">Monitor and manage ticket bookings.</p>
        </div>
        <TicketDialog />
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-1 max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search tickets..." 
              className="pl-9 bg-muted/50 border-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
            {['All', 'Booked', 'Cancelled', 'Attended'].map(status => (
              <Button key={status} variant="outline" size="sm" className="rounded-full">
                {status}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="p-4 space-y-4">
            {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Movie</TableHead>
                  <TableHead>Seat</TableHead>
                  <TableHead>Showtime</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tickets?.map((ticket) => (
                  <TableRow key={ticket.id} className="hover:bg-muted/20">
                    <TableCell className="font-medium">{ticket.customerName}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Tag className="w-3 h-3 text-muted-foreground" />
                        {ticket.movieTitle}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{ticket.seat}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(new Date(ticket.showtime), "MMM d, h:mm a")}
                    </TableCell>
                    <TableCell>${ticket.price}</TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={`capitalize border-0 ${
                          ticket.status === 'booked' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                          ticket.status === 'cancelled' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                          'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                        }`}
                      >
                        {ticket.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {ticket.status === 'booked' && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleStatusChange(ticket.id, 'cancelled')}
                        >
                          Cancel
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </Layout>
  );
}

function TicketDialog() {
  const [open, setOpen] = useState(false);
  const createTicket = useCreateTicket();
  
  const form = useForm<InsertTicket>({
    resolver: zodResolver(insertTicketSchema),
    defaultValues: {
      customerName: "",
      movieTitle: "",
      seat: "",
      price: "15.00",
      status: "booked",
      showtime: new Date()
    }
  });

  const onSubmit = (data: InsertTicket) => {
    createTicket.mutate(data, { onSuccess: () => setOpen(false) });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
          <Plus className="w-4 h-4" /> Issue Ticket
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Issue New Ticket</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Customer Name</Label>
            <Input {...form.register("customerName")} placeholder="John Doe" />
            {form.formState.errors.customerName && <p className="text-destructive text-xs">{form.formState.errors.customerName.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>Movie Title</Label>
            <Input {...form.register("movieTitle")} placeholder="The Matrix" />
            {form.formState.errors.movieTitle && <p className="text-destructive text-xs">{form.formState.errors.movieTitle.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
              <Label>Seat Number</Label>
              <Input {...form.register("seat")} placeholder="A12" />
              {form.formState.errors.seat && <p className="text-destructive text-xs">{form.formState.errors.seat.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Price ($)</Label>
              <Input {...form.register("price")} placeholder="15.00" type="number" step="0.01" />
              {form.formState.errors.price && <p className="text-destructive text-xs">{form.formState.errors.price.message}</p>}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Showtime</Label>
            <Input 
              type="datetime-local" 
              {...form.register("showtime", { valueAsDate: true })} 
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createTicket.isPending}>
              {createTicket.isPending ? 'Issuing...' : 'Issue Ticket'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
