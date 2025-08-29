
"use client";

import * as React from "react";
import Image from "next/image";
import { format, differenceInMinutes, addMinutes } from "date-fns";
import {
  ArrowRight,
  Calendar as CalendarIcon,
  CheckCircle,
  Clock,
  User,
  Monitor,
  MapPin,
  MessageSquare,
  Users as UsersIcon,
  Edit,
  Trash2,
  MoreVertical,
} from "lucide-react";

import { useToast } from "@/hooks/use-toast";
import { eventsData, bookingsData as initialBookings, usersData } from "@/lib/data";
import type { User as Parent, Event, Booking, Child, TimeSlot, Notification } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import Notifications from "@/components/notifications";

interface ParentPortalProps {
  user: Parent;
}

export default function ParentPortal({ user }: ParentPortalProps) {
  const { toast } = useToast();
  const [bookings, setBookings] = React.useState<Booking[]>(initialBookings);
  const [selectedEvent, setSelectedEvent] = React.useState<Event | null>(null);
  const [selectedChildren, setSelectedChildren] = React.useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = React.useState<TimeSlot | null>(
    null
  );
  const [meetingType, setMeetingType] = React.useState<'physical' | 'online'>('physical');
  const [isBooking, setIsBooking] = React.useState(false);
  const [apologyDialog, setApologyDialog] = React.useState<string | null>(null);
  const [apologyMessage, setApologyMessage] = React.useState('');
  const [editingBooking, setEditingBooking] = React.useState<Booking | null>(null);
  const [deletingBooking, setDeletingBooking] = React.useState<string | null>(null);
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(
    new Date()
  );

  const parentBookings = bookings.filter((b) => b.parentId === user.id);
  const bookingsForSelectedDay = parentBookings.filter(
    (b) => format(b.startTime, "yyyy-MM-dd") === format(selectedDate || new Date(), "yyyy-MM-dd")
  ).sort((a,b) => a.startTime.getTime() - b.startTime.getTime());

  const bookedSlotTimes = React.useMemo(() => {
    return new Set(bookings.map((b) => `${b.startTime.getTime()}-${b.teacherId}`));
  }, [bookings]);

  const handleBookSlot = () => {
    if (!selectedEvent || !selectedSlot || selectedChildren.length === 0) return;

    setIsBooking(true);
    const bookingDuration = selectedEvent.duration;
    const newBookings: Booking[] = [];
    
    // Check if the selected slot is already booked by someone else
    const slotKey = `${selectedSlot.startTime.getTime()}-${selectedSlot.teacherId}`;
    const isSlotTaken = bookedSlotTimes.has(slotKey);
    
    if (isSlotTaken) {
      toast({
        variant: "destructive",
        title: "Slot Unavailable",
        description: "This time slot has been taken by another parent. Please select a different time.",
      });
      setIsBooking(false);
      return;
    }
    
    // Calculate start times for each child with 45-minute gaps
    selectedChildren.forEach((childId, index) => {
      const startTime = addMinutes(selectedSlot.startTime, index * (bookingDuration + 45));
      const endTime = addMinutes(startTime, bookingDuration);
      
      newBookings.push({
        id: `booking-${Date.now()}-${index}`,
        eventId: selectedEvent.id,
        parentId: user.id,
        childId: childId,
        teacherId: selectedSlot.teacherId,
        startTime: startTime,
        endTime: endTime,
        status: "confirmed",
        meetingType: meetingType,
      });
    });

    // Simulate booking process
    setTimeout(() => {
      setBookings((prev) => [...prev, ...newBookings]);
      
      toast({
        title: "Bookings Confirmed!",
        description: `${selectedChildren.length} appointment(s) booked for ${selectedEvent.title} with 45-minute intervals.`,
      });
      setIsBooking(false);
      setSelectedEvent(null);
      setSelectedSlot(null);
      setSelectedChildren([]);
      setMeetingType('physical');
    }, 1000);
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings(prev => prev.filter(b => b.id !== bookingId));
    toast({
      title: "Booking Cancelled",
      description: "Your appointment has been cancelled successfully.",
    });
    setDeletingBooking(null);
  };

  const handleRescheduleBooking = (booking: Booking) => {
    const event = eventsData.find(e => e.id === booking.eventId);
    if (event) {
      setSelectedEvent(event);
      setSelectedChildren([booking.childId]);
      setMeetingType(booking.meetingType);
      setEditingBooking(booking);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline">Parent Booking Portal</h1>
      <Tabs defaultValue="events" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="events">Book Events</TabsTrigger>
          <TabsTrigger value="schedule">My Schedule</TabsTrigger>
        </TabsList>
        <TabsContent value="events">
          <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 mt-4">
            {eventsData.map((event) => {
              const availableSlots = event.availableSlots.filter(slot => 
                !bookedSlotTimes.has(`${slot.startTime.getTime()}-${slot.teacherId}`)
              ).length;
              
              return (
                <Card key={event.id} className="flex flex-col hover:shadow-lg transition-shadow">
                  <CardHeader className="p-0">
                    <Image
                      src={event.image}
                      alt={event.title}
                      width={600}
                      height={300}
                      data-ai-hint="school event"
                      className="rounded-t-lg aspect-[2/1] object-cover"
                    />
                  </CardHeader>
                  <CardContent className="flex-grow p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 text-primary">
                        <event.icon className="w-5 h-5" />
                        <span className="font-semibold text-sm">{event.type}</span>
                      </div>
                      <Badge variant="secondary">
                        {availableSlots} slots available
                      </Badge>
                    </div>
                    <CardTitle className="mb-3 font-headline text-xl">{event.title}</CardTitle>
                    <p className="text-muted-foreground text-sm mb-4">
                      {event.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <CalendarIcon className="w-4 h-4" />
                        <span>{format(event.date, "PPP")}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{event.duration} min</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button
                      onClick={() => setSelectedEvent(event)}
                      className="w-full h-12"
                      disabled={availableSlots === 0}
                    >
                      {availableSlots === 0 ? 'Fully Booked' : 'Book Appointment'}
                      {availableSlots > 0 && <ArrowRight className="ml-2 h-4 w-4" />}
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </TabsContent>
        <TabsContent value="schedule">
          <div className="grid gap-6 mt-4">
            <Notifications user={user} />
            <Card>
              <CardHeader>
                <CardTitle className="font-headline">My Confirmed Bookings</CardTitle>
                <CardDescription>View your schedule at a glance.</CardDescription>
              </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-6">
              <div>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-md border"
                  modifiers={{ booked: parentBookings.map(b => b.startTime) }}
                  modifiersStyles={{ booked: {
                    color: 'hsl(var(--primary-foreground))',
                    backgroundColor: 'hsl(var(--primary))'
                  }}}
                />
              </div>
              <div className="space-y-4">
                <h3 className="font-semibold">
                  Bookings for {format(selectedDate || new Date(), "PPP")}
                </h3>
                {bookingsForSelectedDay.length > 0 ? (
                  <ul className="space-y-4">
                    {bookingsForSelectedDay.map(booking => {
                        const event = eventsData.find(e => e.id === booking.eventId);
                        const child = user.children?.find(c => c.id === booking.childId);
                        const teacher = usersData.find(t => t.id === booking.teacherId);
                        return (
                           <li key={booking.id} className="p-4 rounded-lg border bg-card">
                             <div className="flex items-start gap-4">
                               <div className="bg-primary/10 text-primary p-2 rounded-full">
                                 {event && <event.icon className="w-6 h-6"/>}
                               </div>
                               <div className="flex-grow">
                                  <div className="flex items-start justify-between">
                                    <div>
                                      <p className="font-semibold">{event?.title}</p>
                                      <p className="text-sm text-muted-foreground flex items-center gap-2"><Clock className="w-4 h-4"/>{format(booking.startTime, 'p')} - {format(booking.endTime, 'p')}</p>
                                    </div>
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="sm">
                                          <MoreVertical className="w-4 h-4" />
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end">
                                        <DropdownMenuItem onClick={() => handleRescheduleBooking(booking)}>
                                          <Edit className="w-4 h-4 mr-2" />
                                          Reschedule
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => setApologyDialog(booking.id)}>
                                          <MessageSquare className="w-4 h-4 mr-2" />
                                          Send Apology
                                        </DropdownMenuItem>
                                        <DropdownMenuItem 
                                          onClick={() => setDeletingBooking(booking.id)}
                                          className="text-destructive"
                                        >
                                          <Trash2 className="w-4 h-4 mr-2" />
                                          Cancel Booking
                                        </DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </div>
                                  <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1"><User className="w-4 h-4"/>For {child?.name} ({child?.grade}) with {teacher?.name}</p>
                                  <div className="flex items-center justify-between mt-2">
                                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                                      {booking.meetingType === 'online' ? <Monitor className="w-4 h-4"/> : <MapPin className="w-4 h-4"/>}
                                      {booking.meetingType === 'online' ? 'Online Meeting' : 'Physical Meeting'}
                                    </p>
                                    <Badge variant={booking.status === 'confirmed' ? 'default' : booking.status === 'cancelled' ? 'destructive' : 'secondary'}>
                                      <CheckCircle className="w-3.5 h-3.5 mr-1"/>
                                      {booking.status}
                                    </Badge>
                                  </div>
                               </div>
                             </div>
                           </li>
                        )
                    })}
                  </ul>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
                     <CalendarIcon className="w-12 h-12 text-muted-foreground mb-2"/>
                     <p className="font-semibold">No bookings for this day.</p>
                     <p className="text-sm text-muted-foreground">Select a day with a blue dot to see your bookings.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          </div>
        </TabsContent>
        

      </Tabs>

      {selectedEvent && (
        <Dialog open={!!selectedEvent} onOpenChange={() => {
          setSelectedEvent(null);
          setEditingBooking(null);
          setSelectedChildren([]);
        }}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <selectedEvent.icon className="w-8 h-8 text-primary" />
                <div>
                  <DialogTitle className="font-headline text-xl">{selectedEvent.title}</DialogTitle>
                  <DialogDescription className="text-base">
                    {format(selectedEvent.date, "PPPP")} • {selectedEvent.type}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
            
            <div className="space-y-6 py-4">
              {editingBooking && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm font-medium text-blue-800">Rescheduling appointment for {user.children?.find(c => c.id === editingBooking.childId)?.name}</p>
                  <p className="text-xs text-blue-600">Current time: {format(editingBooking.startTime, 'PPp')}</p>
                </div>
              )}
              
              {/* Child Selection */}
              <div className="space-y-3">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <UsersIcon className="w-4 h-4" />
                  {editingBooking ? 'Child' : 'Select Children (Multiple allowed)'}
                </label>
                <div className="space-y-2 border rounded-lg p-3 bg-muted/20">
                  {user.children?.map((child) => (
                    <div key={child.id} className="flex items-center space-x-3">
                      <Checkbox
                        id={child.id}
                        checked={selectedChildren.includes(child.id)}
                        disabled={editingBooking && editingBooking.childId !== child.id}
                        onCheckedChange={(checked) => {
                          if (editingBooking) return; // Prevent changing child when editing
                          if (checked) {
                            setSelectedChildren(prev => [...prev, child.id]);
                          } else {
                            setSelectedChildren(prev => prev.filter(id => id !== child.id));
                          }
                        }}
                      />
                      <Label htmlFor={child.id} className="flex items-center gap-3 cursor-pointer flex-1">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <span className="text-sm font-semibold text-primary">
                            {child.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{child.name}</p>
                          <p className="text-xs text-muted-foreground">{child.grade} • Class {child.classId.replace('class', '')}</p>
                        </div>
                      </Label>
                    </div>
                  ))}
                </div>
                {selectedChildren.length > 1 && (
                  <div className="text-xs text-muted-foreground bg-blue-50 border border-blue-200 rounded p-2">
                    ℹ️ Multiple children selected. Appointments will be scheduled with 45-minute intervals automatically.
                  </div>
                )}
              </div>

              {/* Time Slot Selection */}
              <div className="space-y-3">
                <label className="text-sm font-semibold">Available Time Slots</label>
                <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto p-2 border rounded-lg bg-muted/20">
                  {selectedEvent.availableSlots
                    .filter(slot => !bookedSlotTimes.has(`${slot.startTime.getTime()}-${slot.teacherId}`))
                    .map((slot) => {
                      const teacher = usersData.find(u => u.id === slot.teacherId);
                      const isSelected = selectedSlot?.startTime === slot.startTime && selectedSlot?.teacherId === slot.teacherId;
                      return (
                        <Button
                          key={`${slot.startTime.toISOString()}-${slot.teacherId}`}
                          variant={isSelected ? "default" : "outline"}
                          className={`h-16 flex flex-col gap-1 ${isSelected ? 'ring-2 ring-primary' : ''}`}
                          onClick={() => setSelectedSlot(slot)}
                        >
                          <span className="font-semibold">{format(slot.startTime, "p")}</span>
                          <span className="text-xs opacity-80">{teacher?.name}</span>
                        </Button>
                      );
                    })}
                </div>
                {selectedEvent.availableSlots.filter(slot => !bookedSlotTimes.has(`${slot.startTime.getTime()}-${slot.teacherId}`)).length === 0 && (
                  <p className="text-center text-muted-foreground py-8 border-2 border-dashed rounded-lg">
                    No available slots for this event.
                  </p>
                )}
              </div>

              {/* Meeting Type Selection */}
              <div className="space-y-3">
                <label className="text-sm font-semibold">Meeting Type</label>
                <RadioGroup value={meetingType} onValueChange={(value: 'physical' | 'online') => setMeetingType(value)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="physical" id="physical" />
                    <Label htmlFor="physical" className="flex items-center gap-2 cursor-pointer">
                      <MapPin className="w-4 h-4" />
                      Physical Meeting (Default)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="online" id="online" />
                    <Label htmlFor="online" className="flex items-center gap-2 cursor-pointer">
                      <Monitor className="w-4 h-4" />
                      Online Meeting
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Booking Summary */}
              {selectedChildren.length > 0 && selectedSlot && selectedEvent && (
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">Booking Summary</h4>
                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Children ({selectedChildren.length}):</span>
                      <div className="mt-1 space-y-1">
                        {selectedChildren.map((childId, index) => {
                          const child = user.children?.find(c => c.id === childId);
                          if (!child) return null;
                          const bookingDuration = selectedEvent.duration || 30;
                          const startTime = addMinutes(selectedSlot.startTime, index * (bookingDuration + 45));
                          return (
                            <div key={childId} className="flex justify-between items-center bg-white/50 rounded p-2">
                              <span className="font-medium">{child.name} ({child.grade})</span>
                              <span className="text-xs text-muted-foreground">{format(startTime, "p")}</span>
                            </div>
                          );
                        }).filter(Boolean)}
                      </div>
                    </div>
                    <p><span className="text-muted-foreground">Teacher:</span> {usersData.find(u => u.id === selectedSlot.teacherId)?.name || 'Unknown'}</p>
                    <p><span className="text-muted-foreground">Type:</span> {meetingType === 'online' ? 'Online Meeting' : 'Physical Meeting'}</p>
                    <p><span className="text-muted-foreground">Duration:</span> {selectedEvent.duration || 30} min per child</p>
                  </div>
                </div>
              )}
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedEvent(null)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (editingBooking && selectedSlot && selectedEvent) {
                    setBookings(prev => prev.map(b => 
                      b.id === editingBooking.id 
                        ? { ...b, startTime: selectedSlot.startTime, endTime: addMinutes(selectedSlot.startTime, selectedEvent.duration), teacherId: selectedSlot.teacherId }
                        : b
                    ));
                    toast({
                      title: "Booking Rescheduled!",
                      description: `Your appointment has been moved to ${format(selectedSlot.startTime, 'PPp')}.`,
                    });
                    setSelectedEvent(null);
                    setEditingBooking(null);
                    setSelectedChildren([]);
                  } else {
                    handleBookSlot();
                  }
                }}
                disabled={!selectedSlot || selectedChildren.length === 0 || isBooking}
                className="min-w-32"
              >
                {isBooking ? "Processing..." : editingBooking ? "Reschedule" : "Confirm Booking"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Apology Dialog */}
      {apologyDialog && (
        <Dialog open={!!apologyDialog} onOpenChange={() => setApologyDialog(null)}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="font-headline flex items-center gap-2">
                <MessageSquare className="w-6 h-6" />
                Send Apology
              </DialogTitle>
              <DialogDescription>
                Let the teacher know you won't be able to attend this appointment.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="apology">Apology Message</Label>
                <Textarea
                  id="apology"
                  placeholder="I apologize for not being able to attend..."
                  value={apologyMessage}
                  onChange={(e) => setApologyMessage(e.target.value)}
                  className="mt-2"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setApologyDialog(null)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  // Update booking with apology
                  const booking = bookings.find(b => b.id === apologyDialog);
                  if (booking) {
                    setBookings(prev => prev.map(b => 
                      b.id === apologyDialog 
                        ? { ...b, apologyMessage, status: 'cancelled' as const }
                        : b
                    ));
                    toast({
                      title: "Apology Sent",
                      description: "Your apology message has been sent to the teacher.",
                    });
                  }
                  setApologyDialog(null);
                  setApologyMessage('');
                }}
                disabled={!apologyMessage.trim()}
              >
                Send Apology
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Cancel Booking Confirmation */}
      {deletingBooking && (
        <AlertDialog open={!!deletingBooking} onOpenChange={() => setDeletingBooking(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel Booking</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to cancel this appointment? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep Booking</AlertDialogCancel>
              <AlertDialogAction onClick={() => handleCancelBooking(deletingBooking)}>
                Cancel Booking
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
