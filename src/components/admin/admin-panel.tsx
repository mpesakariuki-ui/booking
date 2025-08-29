
"use client";

import * as React from "react";
import { format } from "date-fns";
import { BookOpenCheck, Calendar, Users, PlusCircle, Edit, Trash2, Eye, FileText } from "lucide-react";

import { usersData, bookingsData, eventsData as initialEventsData } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import AiSummary from "../ai-summary";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import CreateEventForm from "./create-event-form";
import type { Event } from "@/lib/types";

export default function AdminPanel() {
  const [eventsData, setEventsData] = React.useState(initialEventsData);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [selectedEvent, setSelectedEvent] = React.useState<Event | null>(null);
  const [editingEvent, setEditingEvent] = React.useState<Event | null>(null);
  
  const sortedBookings = [...bookingsData].sort((a, b) => b.startTime.getTime() - a.startTime.getTime());

  const handleEventCreated = (newEvent: Event) => {
    setEventsData(prevEvents => [...prevEvents, newEvent]);
    setDialogOpen(false);
  };

  const handleEventUpdated = (updatedEvent: Event) => {
    setEventsData(prevEvents => prevEvents.map(e => e.id === updatedEvent.id ? updatedEvent : e));
    setEditingEvent(null);
  };

  const handleDeleteEvent = (eventId: string) => {
    setEventsData(prevEvents => prevEvents.filter(e => e.id !== eventId));
  };

  const getEventBookings = (eventId: string) => {
    return bookingsData.filter(b => b.eventId === eventId);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold font-headline">Admin Control Panel</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2" />
              Create Event
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-headline">Create New Event</DialogTitle>
            </DialogHeader>
            <div className="max-h-[70vh] overflow-y-auto pr-2">
              <CreateEventForm onEventCreated={handleEventCreated} />
            </div>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <BookOpenCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bookingsData.length}</div>
            <p className="text-xs text-muted-foreground">Across all events</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Registered Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{usersData.length}</div>
            <p className="text-xs text-muted-foreground">Parents, Teachers, and Admins</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{eventsData.length}</div>
            <p className="text-xs text-muted-foreground">Upcoming school events</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="events">Manage Events</TabsTrigger>
          <TabsTrigger value="bookings">All Bookings</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Recent Bookings</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Event</TableHead>
                        <TableHead>Parent</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sortedBookings.slice(0, 5).map((booking) => {
                        const event = eventsData.find((e) => e.id === booking.eventId);
                        const parent = usersData.find((u) => u.id === booking.parentId);
                        return (
                          <TableRow key={booking.id}>
                            <TableCell className="font-medium">{event?.title}</TableCell>
                            <TableCell>{parent?.name}</TableCell>
                            <TableCell>{format(booking.startTime, "Pp")}</TableCell>
                            <TableCell>
                              <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                                {booking.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
            <div className="space-y-6">
              <AiSummary bookings={bookingsData} events={eventsData} users={usersData} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Event Management</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {eventsData.map((event) => {
                  const eventBookings = getEventBookings(event.id);
                  const availableSlots = event.availableSlots.length - eventBookings.length;
                  
                  return (
                    <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        {event.thumbnail ? (
                          <img src={event.thumbnail} alt={event.title} className="w-16 h-16 object-cover rounded-lg border" />
                        ) : (
                          <div className="bg-primary/10 p-2 rounded-full">
                            <event.icon className="w-6 h-6 text-primary" />
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold">{event.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {format(event.date, "PPP")} • {event.type}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {eventBookings.length} bookings • {availableSlots} slots available
                            {event.documents && event.documents.length > 0 && (
                              <span> • {event.documents.length} documents</span>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedEvent(event)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingEvent(event)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Event</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{event.title}"? This action cannot be undone and will cancel all existing bookings.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteEvent(event.id)}>
                                Delete Event
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bookings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">All Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Event</TableHead>
                    <TableHead>Parent</TableHead>
                    <TableHead>Child</TableHead>
                    <TableHead>Teacher</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedBookings.map((booking) => {
                    const event = eventsData.find((e) => e.id === booking.eventId);
                    const parent = usersData.find((u) => u.id === booking.parentId);
                    const teacher = usersData.find((u) => u.id === booking.teacherId);
                    const child = parent?.children?.find(c => c.id === booking.childId);
                    return (
                      <TableRow key={booking.id}>
                        <TableCell className="font-medium">{event?.title}</TableCell>
                        <TableCell>{parent?.name}</TableCell>
                        <TableCell>{child?.name} ({child?.grade})</TableCell>
                        <TableCell>{teacher?.name}</TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <span>{format(booking.startTime, "Pp")}</span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              {booking.meetingType === 'online' ? '💻' : '📍'} {booking.meetingType}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <Badge variant={booking.status === 'confirmed' ? 'default' : booking.status === 'cancelled' ? 'destructive' : 'secondary'}>
                              {booking.status}
                            </Badge>
                            {booking.apologyMessage && (
                              <span className="text-xs text-muted-foreground">Has apology</span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      {/* Event Details Dialog */}
      {selectedEvent && (
        <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <selectedEvent.icon className="w-8 h-8 text-primary" />
                <div>
                  <DialogTitle className="font-headline">{selectedEvent.title}</DialogTitle>
                  <p className="text-sm text-muted-foreground">
                    {format(selectedEvent.date, "PPPP")} • {selectedEvent.type}
                  </p>
                </div>
              </div>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Description</h4>
                <p className="text-sm text-muted-foreground">{selectedEvent.description}</p>
              </div>
              
              {selectedEvent.thumbnail && (
                <div>
                  <h4 className="font-semibold mb-2">Thumbnail</h4>
                  <img src={selectedEvent.thumbnail} alt="Event thumbnail" className="w-32 h-32 object-cover rounded-lg border" />
                </div>
              )}
              
              {selectedEvent.documents && selectedEvent.documents.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Documents ({selectedEvent.documents.length})</h4>
                  <div className="space-y-2">
                    {selectedEvent.documents.map((doc, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-muted/50 rounded">
                        <FileText className="w-4 h-4" />
                        <span className="text-sm">{doc.name}</span>
                        <span className="text-xs text-muted-foreground">({doc.size})</span>
                        <Button variant="ghost" size="sm" asChild>
                          <a href={doc.url} download={doc.name} className="ml-auto">
                            Download
                          </a>
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div>
                <h4 className="font-semibold mb-2">Bookings ({getEventBookings(selectedEvent.id).length})</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {getEventBookings(selectedEvent.id).map((booking) => {
                    const parent = usersData.find(u => u.id === booking.parentId);
                    const child = parent?.children?.find(c => c.id === booking.childId);
                    const teacher = usersData.find(u => u.id === booking.teacherId);
                    return (
                      <div key={booking.id} className="p-3 bg-muted/50 rounded space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">{parent?.name} - {child?.name} ({child?.grade})</span>
                          <Badge variant={booking.status === 'confirmed' ? 'default' : booking.status === 'cancelled' ? 'destructive' : 'secondary'} className="text-xs">
                            {booking.status}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                          <span>{format(booking.startTime, "p")} with {teacher?.name}</span>
                          <span>{booking.meetingType === 'online' ? '💻 Online' : '📍 Physical'}</span>
                        </div>
                        {booking.apologyMessage && (
                          <div className="text-xs bg-yellow-50 border border-yellow-200 rounded p-2">
                            <strong>Apology:</strong> {booking.apologyMessage}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Event Dialog */}
      {editingEvent && (
        <Dialog open={!!editingEvent} onOpenChange={() => setEditingEvent(null)}>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-headline">Edit Event</DialogTitle>
            </DialogHeader>
            <div className="max-h-[70vh] overflow-y-auto pr-2">
              <CreateEventForm 
                onEventCreated={handleEventUpdated} 
                editingEvent={editingEvent}
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
