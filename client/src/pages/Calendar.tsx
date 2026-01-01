import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useEvents, useCreateEvent, useDeleteEvent } from "@/hooks/use-events";
import { Calendar as BigCalendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { insertEventSchema, type InsertEvent } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

// Setup the localizer for react-big-calendar
const localizer = momentLocalizer(moment);

export default function CalendarPage() {
  const { data: events, isLoading } = useEvents();
  const deleteEvent = useDeleteEvent();
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  const handleSelectEvent = (event: any) => {
    if (confirm(`Delete event "${event.title}"?`)) {
      deleteEvent.mutate(event.id);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Event Schedule</h1>
          <p className="text-muted-foreground">Manage showtimes and special events.</p>
        </div>
        <EventDialog />
      </div>

      <div className="glass-card rounded-2xl p-6 h-[700px] bg-card">
        {isLoading ? (
          <Skeleton className="w-full h-full rounded-xl" />
        ) : (
          <BigCalendar
            localizer={localizer}
            events={events || []}
            startAccessor="start"
            endAccessor="end"
            style={{ height: '100%' }}
            onSelectEvent={handleSelectEvent}
            views={['month', 'week', 'day']}
            defaultView="month"
          />
        )}
      </div>
    </Layout>
  );
}

function EventDialog() {
  const [open, setOpen] = useState(false);
  const createEvent = useCreateEvent();
  
  const form = useForm<InsertEvent>({
    resolver: zodResolver(insertEventSchema),
    defaultValues: {
      title: "",
      start: new Date(),
      end: new Date(new Date().setHours(new Date().getHours() + 2)),
      description: "",
      allDay: false
    }
  });

  const onSubmit = (data: InsertEvent) => {
    createEvent.mutate(data, { onSuccess: () => setOpen(false) });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
          <Plus className="w-4 h-4" /> Add Event
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Schedule New Event</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Event Title</Label>
            <Input {...form.register("title")} placeholder="Special Screening" />
            {form.formState.errors.title && <p className="text-destructive text-xs">{form.formState.errors.title.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Time</Label>
              <Input 
                type="datetime-local" 
                {...form.register("start", { valueAsDate: true })} 
              />
            </div>
            <div className="space-y-2">
              <Label>End Time</Label>
              <Input 
                type="datetime-local" 
                {...form.register("end", { valueAsDate: true })} 
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Input {...form.register("description")} placeholder="Details about the event..." />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createEvent.isPending}>
              {createEvent.isPending ? 'Scheduling...' : 'Schedule Event'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
