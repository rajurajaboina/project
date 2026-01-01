import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from "@/hooks/use-tasks";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, GripVertical, Trash2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { insertTaskSchema, type InsertTask, type Task } from "@shared/schema";
import { cn } from "@/lib/utils";

export default function KanbanPage() {
  const { data: tasks = [] } = useTasks();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const columns = useMemo(() => {
    const cols = {
      todo: [] as Task[],
      "in-progress": [] as Task[],
      done: [] as Task[]
    };
    tasks.forEach(task => {
      if (cols[task.status as keyof typeof cols]) {
        cols[task.status as keyof typeof cols].push(task);
      }
    });
    return cols;
  }, [tasks]);

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    // Optimistic update logic would go here
    // For now we just fire the mutation
    updateTask.mutate({
      id: parseInt(draggableId),
      status: destination.droppableId,
      order: destination.index
    });
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Task Board</h1>
          <p className="text-muted-foreground">Manage daily operations and tasks.</p>
        </div>
        <TaskDialog />
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
          {(Object.keys(columns) as Array<keyof typeof columns>).map((colId) => (
            <div key={colId} className="flex flex-col h-full bg-muted/20 rounded-2xl border border-border/50">
              <div className="p-4 border-b border-border/50 flex items-center justify-between">
                <h3 className="font-bold capitalize text-sm flex items-center gap-2">
                  <div className={cn("w-2 h-2 rounded-full", {
                    "bg-slate-500": colId === "todo",
                    "bg-blue-500": colId === "in-progress",
                    "bg-emerald-500": colId === "done"
                  })} />
                  {colId.replace("-", " ")}
                </h3>
                <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
                  {columns[colId].length}
                </span>
              </div>
              
              <Droppable droppableId={colId}>
                {(provided, snapshot) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className={cn(
                      "flex-1 p-4 space-y-3 transition-colors",
                      snapshot.isDraggingOver ? "bg-muted/30" : ""
                    )}
                  >
                    {columns[colId].map((task, index) => (
                      <Draggable key={task.id} draggableId={String(task.id)} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={cn(
                              "bg-card p-4 rounded-xl border border-border shadow-sm group hover:border-primary/50 transition-all",
                              snapshot.isDragging ? "shadow-lg rotate-2 scale-105" : ""
                            )}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <p className="font-medium text-sm leading-snug">{task.content}</p>
                              <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-50 cursor-grab" />
                            </div>
                            <div className="flex items-center justify-between mt-3">
                              <span className={cn("text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded", {
                                "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400": task.priority === "high",
                                "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400": task.priority === "medium",
                                "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400": task.priority === "low",
                              })}>
                                {task.priority}
                              </span>
                              <button 
                                onClick={() => deleteTask.mutate(task.id)}
                                className="text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </Layout>
  );
}

function TaskDialog() {
  const [open, setOpen] = useState(false);
  const createTask = useCreateTask();
  
  const form = useForm<InsertTask>({
    resolver: zodResolver(insertTaskSchema),
    defaultValues: {
      content: "",
      priority: "medium",
      status: "todo",
      order: 0
    }
  });

  const onSubmit = (data: InsertTask) => {
    createTask.mutate(data, { onSuccess: () => setOpen(false) });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
          <Plus className="w-4 h-4" /> Add Task
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Task Description</Label>
            <Input {...form.register("content")} placeholder="Fix projector in Room 3" />
            {form.formState.errors.content && <p className="text-destructive text-xs">{form.formState.errors.content.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
              <Label>Priority</Label>
              <select {...form.register("priority")} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <select {...form.register("status")} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createTask.isPending}>
              {createTask.isPending ? 'Creating...' : 'Create Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
