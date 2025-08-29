"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { usersData } from "@/lib/data";
import type { User } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BookOpenCheck, Calendar, Users, GraduationCap, ArrowRight, Star, Shield, Clock } from "lucide-react";

export default function HomePage() {
  const [selectedUser, setSelectedUser] = React.useState<User | null>(null);
  const router = useRouter();

  const handleLogin = (user: User) => {
    localStorage.setItem("currentUser", JSON.stringify(user));
    switch (user.role) {
      case "admin":
        router.push("/admin");
        break;
      case "teacher":
        router.push("/teacher");
        break;
      case "parent":
        router.push("/parent");
        break;
    }
  };

  const features = [
    { icon: Calendar, title: "Easy Booking", desc: "Book appointments with just a few clicks" },
    { icon: Shield, title: "Secure Platform", desc: "Your data is safe and protected" },
    { icon: Clock, title: "Real-time Updates", desc: "Get instant notifications and confirmations" },
  ];

  const roleCards = [
    {
      role: "parent",
      title: "Parents",
      description: "Book meetings, view schedules, and stay connected with your child's education",
      icon: Users,
      color: "bg-blue-50 border-blue-200 hover:bg-blue-100",
      users: usersData.filter(u => u.role === 'parent')
    },
    {
      role: "teacher",
      title: "Teachers", 
      description: "Manage your appointments and view parent meeting schedules",
      icon: GraduationCap,
      color: "bg-green-50 border-green-200 hover:bg-green-100",
      users: usersData.filter(u => u.role === 'teacher')
    },
    {
      role: "admin",
      title: "Administrators",
      description: "Full system control, event management, and oversight capabilities",
      icon: Shield,
      color: "bg-purple-50 border-purple-200 hover:bg-purple-100",
      users: usersData.filter(u => u.role === 'admin')
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-blue-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpenCheck className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">SchoolWise Events</h1>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Star className="w-4 h-4 text-yellow-500" />
              <span>Trusted by 500+ Schools</span>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            School Event Booking
            <span className="text-blue-600"> Made Simple</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Streamline parent-teacher meetings, open days, and school events with our intuitive booking platform. 
            Connect, schedule, and manage all your school interactions in one place.
          </p>
          
          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {features.map((feature, index) => (
              <div key={index} className="flex flex-col items-center p-6 bg-white rounded-xl shadow-sm border border-gray-100">
                <feature.icon className="w-12 h-12 text-blue-600 mb-4" />
                <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm text-center">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Role Selection */}
        <div className="mb-16">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-8">Choose Your Role</h3>
          <div className="grid md:grid-cols-3 gap-8">
            {roleCards.map((roleCard) => (
              <Card key={roleCard.role} className={`${roleCard.color} transition-all duration-200 cursor-pointer transform hover:scale-105`}>
                <CardHeader className="text-center pb-4">
                  <roleCard.icon className="w-16 h-16 mx-auto mb-4 text-gray-700" />
                  <CardTitle className="text-xl font-bold text-gray-900">{roleCard.title}</CardTitle>
                  <p className="text-gray-600 text-sm">{roleCard.description}</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  {roleCard.users.map((user) => (
                    <Button
                      key={user.id}
                      variant="outline"
                      className="w-full justify-start h-auto p-4 bg-white/80 hover:bg-white border-gray-200"
                      onClick={() => handleLogin(user)}
                    >
                      <Avatar className="w-10 h-10 mr-3">
                        <AvatarImage src={`https://i.pravatar.cc/40?u=${user.id}`} />
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 text-left">
                        <p className="font-semibold text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400" />
                    </Button>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">500+</div>
              <div className="text-gray-600">Schools Using</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">10K+</div>
              <div className="text-gray-600">Events Booked</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-600 mb-2">25K+</div>
              <div className="text-gray-600">Happy Parents</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-orange-600 mb-2">99.9%</div>
              <div className="text-gray-600">Uptime</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <BookOpenCheck className="w-6 h-6" />
            <span className="font-semibold">SchoolWise Events</span>
          </div>
          <p className="text-gray-400">© 2024 SchoolWise Events. Making school communication effortless.</p>
        </div>
      </footer>
    </div>
  );
}
