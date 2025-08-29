import type { LucideIcon } from 'lucide-react';

export type UserRole = 'parent' | 'teacher' | 'admin';

export interface Child {
  id: string;
  name: string;
  classId: string;
  grade: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  classId?: string;
  children?: Child[];
}

export interface TimeSlot {
  startTime: Date;
  teacherId: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: Date;
  type: 'Open Day' | 'Parent-Teacher Meeting' | 'Special Activity';
  icon: LucideIcon;
  image: string;
  thumbnail?: string;
  documents?: { name: string; url: string; size: string }[];
  duration: number; // in minutes
  availableSlots: TimeSlot[];
}

export interface Booking {
  id: string;
  eventId: string;
  parentId: string;
  childId: string;
  teacherId: string;
  startTime: Date;
  endTime: Date;
  status: 'confirmed' | 'pending' | 'cancelled' | 'missed';
  meetingType: 'physical' | 'online';
  apologyMessage?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'booking_confirmed' | 'booking_pending' | 'booking_cancelled' | 'booking_missed';
  message: string;
  read: boolean;
  createdAt: Date;
}
