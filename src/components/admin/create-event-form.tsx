
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import {
  BookOpen,
  Calendar as CalendarIcon,
  CalendarDays,
  Presentation,
  Upload,
  FileText,
  X,
  Image as ImageIcon,
} from "lucide-react";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { Event } from "@/lib/types";
import { usersData } from "@/lib/data";

const eventFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters long."),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters long."),
  date: z.date({ required_error: "A date is required." }),
  type: z.enum(
    ["Open Day", "Parent-Teacher Meeting", "Special Activity"],
    { required_error: "You need to select an event type." }
  ),
  duration: z.number().min(15, "Duration must be at least 15 minutes").max(180, "Duration cannot exceed 3 hours"),
  image: z.string().url("Please enter a valid image URL."),
  thumbnail: z.string().optional(),
});

type EventFormValues = z.infer<typeof eventFormSchema>;

interface CreateEventFormProps {
  onEventCreated: (event: Event) => void;
  editingEvent?: Event;
}

const generateSlots = (date: Date, teacherIds: string[], startHour: number, endHour: number, slotDuration: number): Event['availableSlots'] => {
    const slots: Event['availableSlots'] = [];
    teacherIds.forEach(teacherId => {
      let currentTime = new Date(date);
      currentTime.setHours(startHour, 0, 0, 0);
      const endTime = new Date(date);
      endTime.setHours(endHour, 0, 0, 0);
  
      while (currentTime < endTime) {
        slots.push({ startTime: new Date(currentTime), teacherId });
        currentTime.setMinutes(currentTime.getMinutes() + slotDuration);
      }
    });
    return slots;
};

export default function CreateEventForm({ onEventCreated, editingEvent }: CreateEventFormProps) {
  const [documents, setDocuments] = React.useState<{ name: string; url: string; size: string }[]>([]);
  const [thumbnailFile, setThumbnailFile] = React.useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = React.useState<string>("");
  
  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: editingEvent?.title || "",
      description: editingEvent?.description || "",
      type: editingEvent?.type || "Parent-Teacher Meeting",
      duration: editingEvent?.duration || 30,
      image: editingEvent?.image || "https://picsum.photos/600/400",
      thumbnail: editingEvent?.thumbnail || "",
    },
  });

  React.useEffect(() => {
    if (editingEvent) {
      setDocuments(editingEvent.documents || []);
      if (editingEvent.thumbnail) {
        setThumbnailPreview(editingEvent.thumbnail);
      }
    }
  }, [editingEvent]);

  const handleThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnailFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setThumbnailPreview(result);
        form.setValue('thumbnail', result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        const newDoc = {
          name: file.name,
          url: reader.result as string,
          size: (file.size / 1024).toFixed(1) + ' KB'
        };
        setDocuments(prev => [...prev, newDoc]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeDocument = (index: number) => {
    setDocuments(prev => prev.filter((_, i) => i !== index));
  };

  function onSubmit(data: EventFormValues) {
    const teacherIds = usersData.filter(u => u.role === 'teacher').map(t => t.id);

    const eventData: Event = {
      id: editingEvent?.id || `event-${Date.now()}`,
      ...data,
      icon:
        data.type === "Open Day"
          ? CalendarDays
          : data.type === "Special Activity"
          ? Presentation
          : BookOpen,
      duration: data.duration,
      thumbnail: data.thumbnail,
      documents: documents.length > 0 ? documents : undefined,
      availableSlots: editingEvent?.availableSlots || generateSlots(data.date, teacherIds, 9, 17, data.duration),
    };
    onEventCreated(eventData);
    form.reset();
    setDocuments([]);
    setThumbnailFile(null);
    setThumbnailPreview("");
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Event Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Annual Sports Day" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Event Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="A brief description of the event."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Event Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Event Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an event type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Parent-Teacher Meeting">
                    Parent-Teacher Meeting
                  </SelectItem>
                  <SelectItem value="Open Day">Open Day</SelectItem>
                  <SelectItem value="Special Activity">
                    Special Activity
                  </SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="duration"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Meeting Duration (minutes)</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  placeholder="30" 
                  {...field} 
                  onChange={(e) => field.onChange(parseInt(e.target.value) || 30)}
                />
              </FormControl>
              <FormDescription>
                How long each appointment will last (15-180 minutes).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="image"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Banner Image URL</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com/image.jpg" {...field} />
              </FormControl>
              <FormDescription>
                Provide a URL for the event's banner image. Use picsum.photos for placeholders.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        {/* Thumbnail Upload */}
        <FormItem>
          <FormLabel>Thumbnail Image</FormLabel>
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <Input
                type="file"
                accept="image/*"
                onChange={handleThumbnailUpload}
                className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/80"
              />
              <Button type="button" variant="outline" size="sm">
                <Upload className="w-4 h-4 mr-2" />
                Upload Thumbnail
              </Button>
            </div>
            {thumbnailPreview && (
              <div className="relative w-32 h-32 border rounded-lg overflow-hidden">
                <img src={thumbnailPreview} alt="Thumbnail preview" className="w-full h-full object-cover" />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute top-1 right-1 w-6 h-6 p-0"
                  onClick={() => {
                    setThumbnailPreview("");
                    setThumbnailFile(null);
                    form.setValue('thumbnail', "");
                  }}
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            )}
          </div>
          <FormDescription>
            Upload a thumbnail image for quick preview (optional).
          </FormDescription>
        </FormItem>

        {/* Document Upload */}
        <FormItem>
          <FormLabel>Additional Documents</FormLabel>
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <Input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.txt,.jpg,.png"
                onChange={handleDocumentUpload}
                className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-secondary file:text-secondary-foreground hover:file:bg-secondary/80"
              />
              <Button type="button" variant="outline" size="sm">
                <FileText className="w-4 h-4 mr-2" />
                Upload Documents
              </Button>
            </div>
            {documents.length > 0 && (
              <div className="space-y-2">
                {documents.map((doc, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      <span className="text-sm">{doc.name}</span>
                      <span className="text-xs text-muted-foreground">({doc.size})</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeDocument(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <FormDescription>
            Upload additional documents like schedules, forms, or information sheets.
          </FormDescription>
        </FormItem>
        
        <Button type="submit">{editingEvent ? 'Update Event' : 'Create Event'}</Button>
      </form>
    </Form>
  );
}
