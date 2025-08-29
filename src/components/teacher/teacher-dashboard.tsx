"use client";

import * as React from "react";
import { format } from "date-fns";
import { BookOpen, CalendarDays, Clock, User as UserIcon, MessageCircle, Send, Star, MoreVertical } from "lucide-react";

import { usersData, bookingsData, eventsData } from "@/lib/data";
import type { User, Booking } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import AiSummary from "../ai-summary";

interface TeacherDashboardProps {
  user: User;
}

export default function TeacherDashboard({ user }: TeacherDashboardProps) {
  const { toast } = useToast();
  const [feedbackDialog, setFeedbackDialog] = React.useState<Booking | null>(null);
  const [feedbackMessage, setFeedbackMessage] = React.useState('');
  const [bookingFeedbacks, setBookingFeedbacks] = React.useState<Record<string, string>>({});
  
  const teacherBookings = bookingsData
    .filter((booking) => booking.teacherId === user.id)
    .sort((a, b) => a.startTime.getTime() - b.startTime.getTime());

  const handleSendFeedback = () => {
    if (feedbackDialog && feedbackMessage.trim()) {
      setBookingFeedbacks(prev => ({
        ...prev,
        [feedbackDialog.id]: feedbackMessage
      }));
      toast({
        title: "Feedback Sent!",
        description: "Your feedback has been sent to the parent.",
      });
      setFeedbackDialog(null);
      setFeedbackMessage('');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline">Teacher Dashboard</h1>
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Upcoming Appointments</CardTitle>
                    <CardDescription>
                        Here are your scheduled meetings with parents.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Parent</TableHead>
                                <TableHead>Student</TableHead>
                                <TableHead>Event</TableHead>
                                <TableHead>Date & Time</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {teacherBookings.length > 0 ? (
                                teacherBookings.map((booking) => {
                                    const parent = usersData.find(u => u.id === booking.parentId);
                                    const student = parent?.children?.find(c => c.id === booking.childId);
                                    const event = eventsData.find(e => e.id === booking.eventId);
                                    return (
                                        <TableRow key={booking.id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="w-8 h-8">
                                                        <AvatarImage src={`https://i.pravatar.cc/40?u=${parent?.id}`} />
                                                        <AvatarFallback>{parent?.name.charAt(0)}</AvatarFallback>
                                                    </Avatar>
                                                    <span className="font-medium">{parent?.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>{student?.name}</TableCell>
                                            <TableCell>{event?.title}</TableCell>
                                            <TableCell>
                                                <div className="space-y-1">
                                                    <div>{format(booking.startTime, "PPP, p")}</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {booking.meetingType === 'online' ? '💻 Online' : '📍 Physical'}
                                                    </div>
                                                    {booking.apologyMessage && (
                                                        <div className="text-xs bg-yellow-100 px-2 py-1 rounded">
                                                            Apology: {booking.apologyMessage.substring(0, 30)}...
                                                        </div>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col gap-1">
                                                    <Badge variant={booking.status === 'confirmed' ? 'default' : booking.status === 'cancelled' ? 'destructive' : 'secondary'}>
                                                        {booking.status}
                                                    </Badge>
                                                    {bookingFeedbacks[booking.id] && (
                                                        <Badge variant="outline" className="text-xs">
                                                            <MessageCircle className="w-3 h-3 mr-1" />
                                                            Feedback Sent
                                                        </Badge>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm">
                                                            <MoreVertical className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => setFeedbackDialog(booking)}>
                                                            <MessageCircle className="w-4 h-4 mr-2" />
                                                            Send Feedback
                                                        </DropdownMenuItem>
                                                        {booking.apologyMessage && (
                                                            <DropdownMenuItem onClick={() => {
                                                                toast({
                                                                    title: "Parent's Apology",
                                                                    description: booking.apologyMessage,
                                                                });
                                                            }}>
                                                                <Star className="w-4 h-4 mr-2" />
                                                                View Apology
                                                            </DropdownMenuItem>
                                                        )}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        No upcoming appointments.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">My Class</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center gap-3">
                        <UserIcon className="w-5 h-5 text-muted-foreground" />
                        <span className="font-semibold">{user.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <BookOpen className="w-5 h-5 text-muted-foreground" />
                        <span>Class {user.classId?.replace('class','')}</span>
                    </div>
                     <div className="flex items-center gap-3">
                        <CalendarDays className="w-5 h-5 text-muted-foreground" />
                        <span>{teacherBookings.length} appointments scheduled</span>
                    </div>
                </CardContent>
            </Card>
            <AiSummary bookings={bookingsData} events={eventsData} users={usersData} />
        </div>
      </div>
      
      {/* Feedback Dialog */}
      {feedbackDialog && (
        <Dialog open={!!feedbackDialog} onOpenChange={() => setFeedbackDialog(null)}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                Send Feedback to Parent
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="bg-muted/50 p-3 rounded-lg">
                <p className="text-sm font-medium">
                  Meeting with {usersData.find(u => u.id === feedbackDialog.parentId)?.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  Student: {usersData.find(u => u.id === feedbackDialog.parentId)?.children?.find(c => c.id === feedbackDialog.childId)?.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {format(feedbackDialog.startTime, 'PPP, p')}
                </p>
              </div>
              <div>
                <Label htmlFor="feedback">Your Feedback</Label>
                <Textarea
                  id="feedback"
                  placeholder="Share your thoughts about the meeting, student progress, or any recommendations..."
                  value={feedbackMessage}
                  onChange={(e) => setFeedbackMessage(e.target.value)}
                  className="mt-2 min-h-[100px]"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setFeedbackDialog(null)}>
                Cancel
              </Button>
              <Button onClick={handleSendFeedback} disabled={!feedbackMessage.trim()}>
                <Send className="w-4 h-4 mr-2" />
                Send Feedback
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
