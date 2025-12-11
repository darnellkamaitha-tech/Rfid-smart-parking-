import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabase';
import { format } from 'date-fns';
import { Calendar, MapPin, Car, Clock, Download, X, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Booking {
  id: string;
  slot_id: string;
  start_time: string;
  end_time: string;
  status: string;
  total_amount: number;
  qr_code: string | null;
  created_at: string;
  slot: {
    slot_number: string;
    zone: string;
    floor: number;
  };
  vehicle: {
    license_plate: string;
    make: string;
    model: string;
  };
}

export function BookingsPage() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  const fetchBookings = async () => {
    if (!profile?.id) return;

    const { data, error } = await supabase
      .from('bookings')
      .select(`
        id,
        slot_id,
        start_time,
        end_time,
        status,
        total_amount,
        qr_code,
        created_at,
        slot:parking_slots(slot_number, zone, floor),
        vehicle:vehicles(license_plate, make, model)
      `)
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to fetch bookings',
      });
    } else {
      setBookings(data as unknown as Booking[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBookings();
  }, [profile?.id]);

  const handleCancelBooking = async (bookingId: string, slotId: string) => {
    const { error } = await supabase
      .from('bookings')
      .update({ status: 'cancelled' })
      .eq('id', bookingId);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to cancel booking',
      });
    } else {
      await supabase
        .from('parking_slots')
        .update({ status: 'available' })
        .eq('id', slotId);

      toast({
        title: 'Booking cancelled',
        description: 'Your booking has been cancelled successfully.',
      });
      fetchBookings();
    }
  };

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
      case 'expired':
        return 'bg-orange-100 text-orange-700';
      default:
        return 'bg-yellow-100 text-yellow-700';
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'active') return ['confirmed', 'active'].includes(booking.status);
    if (activeTab === 'completed') return booking.status === 'completed';
    if (activeTab === 'cancelled') return booking.status === 'cancelled';
    return true;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Bookings</h1>
            <p className="text-muted-foreground mt-1">
              View and manage your parking reservations
            </p>
          </div>
          <Link to="/parking-map">
            <Button className="bg-teal-600 hover:bg-teal-700">
              <MapPin className="mr-2 h-4 w-4" />
              Book New Spot
            </Button>
          </Link>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab}>
            <Card>
              <CardContent className="p-0">
                {loading ? (
                  <div className="flex items-center justify-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
                  </div>
                ) : filteredBookings.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No bookings found</h3>
                    <p className="text-muted-foreground mb-4">
                      {activeTab === 'all'
                        ? "You haven't made any bookings yet"
                        : `No ${activeTab} bookings`}
                    </p>
                    <Link to="/parking-map">
                      <Button className="bg-teal-600 hover:bg-teal-700">
                        Book Your First Spot
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Slot</TableHead>
                        <TableHead>Vehicle</TableHead>
                        <TableHead>Date & Time</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredBookings.map((booking) => {
                        const startDate = new Date(booking.start_time);
                        const endDate = new Date(booking.end_time);
                        const durationHours = Math.round(
                          (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60)
                        );

                        return (
                          <TableRow key={booking.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-teal-600" />
                                <div>
                                  <p className="font-medium">{booking.slot?.slot_number}</p>
                                  <p className="text-xs text-muted-foreground">
                                    Zone {booking.slot?.zone}, Floor {booking.slot?.floor}
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Car className="h-4 w-4 text-muted-foreground" />
                                <div>
                                  <p className="font-medium">{booking.vehicle?.license_plate}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {booking.vehicle?.make} {booking.vehicle?.model}
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div>
                                <p>{format(startDate, 'MMM d, yyyy')}</p>
                                <p className="text-xs text-muted-foreground">
                                  {format(startDate, 'h:mm a')} - {format(endDate, 'h:mm a')}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                <span>
                                  {durationHours >= 24
                                    ? `${Math.floor(durationHours / 24)}d ${durationHours % 24}h`
                                    : `${durationHours}h`}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="font-semibold">
                                ${booking.total_amount.toFixed(2)}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge className={getStatusColor(booking.status)}>
                                {booking.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button variant="ghost" size="sm">
                                  <Download className="h-4 w-4" />
                                </Button>
                                {['confirmed', 'pending'].includes(booking.status) && (
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-red-600"
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>Cancel Booking</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Are you sure you want to cancel this booking? This
                                          action cannot be undone.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>Keep Booking</AlertDialogCancel>
                                        <AlertDialogAction
                                          className="bg-red-600 hover:bg-red-700"
                                          onClick={() =>
                                            handleCancelBooking(booking.id, booking.slot_id)
                                          }
                                        >
                                          Cancel Booking
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
