import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/lib/supabase';
import { Car, Calendar, MapPin, Clock, Plus, ArrowRight } from 'lucide-react';

interface DashboardStats {
  totalVehicles: number;
  activeBookings: number;
  completedBookings: number;
}

interface RecentBooking {
  id: string;
  start_time: string;
  end_time: string;
  status: string;
  slot: {
    slot_number: string;
    zone: string;
  };
  vehicle: {
    license_plate: string;
    make: string;
    model: string;
  };
}

export function DashboardPage() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalVehicles: 0,
    activeBookings: 0,
    completedBookings: 0,
  });
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!profile?.id) return;

      const [vehiclesRes, activeBookingsRes, completedBookingsRes, recentRes] = await Promise.all([
        supabase.from('vehicles').select('id', { count: 'exact' }).eq('user_id', profile.id),
        supabase.from('bookings').select('id', { count: 'exact' }).eq('user_id', profile.id).in('status', ['confirmed', 'active']),
        supabase.from('bookings').select('id', { count: 'exact' }).eq('user_id', profile.id).eq('status', 'completed'),
        supabase
          .from('bookings')
          .select(`
            id,
            start_time,
            end_time,
            status,
            slot:parking_slots(slot_number, zone),
            vehicle:vehicles(license_plate, make, model)
          `)
          .eq('user_id', profile.id)
          .order('created_at', { ascending: false })
          .limit(5),
      ]);

      setStats({
        totalVehicles: vehiclesRes.count || 0,
        activeBookings: activeBookingsRes.count || 0,
        completedBookings: completedBookingsRes.count || 0,
      });

      if (recentRes.data) {
        setRecentBookings(recentRes.data as unknown as RecentBooking[]);
      }

      setLoading(false);
    };

    fetchDashboardData();
  }, [profile?.id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-blue-100 text-blue-700';
      case 'active':
        return 'bg-green-100 text-green-700';
      case 'completed':
        return 'bg-gray-100 text-gray-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-yellow-100 text-yellow-700';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, {profile?.full_name?.split(' ')[0] || 'User'}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's an overview of your parking activity
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Link to="/parking-map">
            <Card className="hover:border-teal-300 transition-colors cursor-pointer h-full">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
                  <MapPin className="h-6 w-6 text-teal-600" />
                </div>
                <div>
                  <h3 className="font-semibold">Book a Spot</h3>
                  <p className="text-sm text-muted-foreground">Find available parking</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/vehicles">
            <Card className="hover:border-teal-300 transition-colors cursor-pointer h-full">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Car className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold">My Vehicles</h3>
                  <p className="text-sm text-muted-foreground">Manage your vehicles</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/bookings">
            <Card className="hover:border-teal-300 transition-colors cursor-pointer h-full">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold">Booking History</h3>
                  <p className="text-sm text-muted-foreground">View past bookings</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Registered Vehicles</CardDescription>
              <CardTitle className="text-3xl">{loading ? '-' : stats.totalVehicles}</CardTitle>
            </CardHeader>
            <CardContent>
              <Link to="/vehicles" className="text-sm text-teal-600 hover:text-teal-700 flex items-center">
                <Plus className="h-4 w-4 mr-1" />
                Add vehicle
              </Link>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Active Bookings</CardDescription>
              <CardTitle className="text-3xl">{loading ? '-' : stats.activeBookings}</CardTitle>
            </CardHeader>
            <CardContent>
              <Link to="/bookings" className="text-sm text-teal-600 hover:text-teal-700 flex items-center">
                View all
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Completed Bookings</CardDescription>
              <CardTitle className="text-3xl">{loading ? '-' : stats.completedBookings}</CardTitle>
            </CardHeader>
            <CardContent>
              <span className="text-sm text-muted-foreground">All time</span>
            </CardContent>
          </Card>
        </div>

        {/* Recent Bookings */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>Your latest parking reservations</CardDescription>
              </div>
              <Link to="/bookings">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : recentBookings.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No bookings yet</p>
                <Link to="/parking-map">
                  <Button className="mt-4 bg-teal-600 hover:bg-teal-700">
                    Book Your First Spot
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                        <MapPin className="h-5 w-5 text-teal-600" />
                      </div>
                      <div>
                        <p className="font-medium">
                          Slot {booking.slot?.slot_number} - Zone {booking.slot?.zone}
                        </p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Car className="h-3 w-3" />
                          <span>
                            {booking.vehicle?.make} {booking.vehicle?.model} ({booking.vehicle?.license_plate})
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge className={getStatusColor(booking.status)}>
                        {booking.status}
                      </Badge>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                        <Clock className="h-3 w-3" />
                        <span>
                          {new Date(booking.start_time).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
