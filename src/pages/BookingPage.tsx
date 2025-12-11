import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabase';
import { format, addHours, setHours, setMinutes } from 'date-fns';
import { MapPin, Car, CalendarIcon, Clock, Loader2, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ParkingSlot {
  id: string;
  slot_number: string;
  floor: number;
  zone: string;
  slot_type: string;
  hourly_rate: number;
  daily_rate: number;
}

interface Vehicle {
  id: string;
  license_plate: string;
  make: string | null;
  model: string | null;
}

export function BookingPage() {
  const { slotId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { toast } = useToast();

  const [slot, setSlot] = useState<ParkingSlot | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [startTime, setStartTime] = useState('09:00');
  const [duration, setDuration] = useState('1');

  useEffect(() => {
    const fetchData = async () => {
      if (!slotId || !profile?.id) return;

      const [slotRes, vehiclesRes] = await Promise.all([
        supabase.from('parking_slots').select('*').eq('id', slotId).single(),
        supabase.from('vehicles').select('*').eq('user_id', profile.id),
      ]);

      if (slotRes.error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to fetch slot details',
        });
        navigate('/parking-map');
        return;
      }

      setSlot(slotRes.data as ParkingSlot);
      setVehicles(vehiclesRes.data as Vehicle[] || []);
      setLoading(false);
    };

    fetchData();
  }, [slotId, profile?.id]);

  const calculateTotal = () => {
    if (!slot) return 0;
    const hours = parseInt(duration);
    if (hours >= 24) {
      const days = Math.floor(hours / 24);
      const remainingHours = hours % 24;
      return days * slot.daily_rate + remainingHours * slot.hourly_rate;
    }
    return hours * slot.hourly_rate;
  };

  const handleSubmit = async () => {
    if (!selectedVehicle) {
      toast({
        variant: 'destructive',
        title: 'Select a vehicle',
        description: 'Please select a vehicle for this booking.',
      });
      return;
    }

    setSubmitting(true);

    const [hours, minutes] = startTime.split(':').map(Number);
    const startDateTime = setMinutes(setHours(selectedDate, hours), minutes);
    const endDateTime = addHours(startDateTime, parseInt(duration));
    const totalAmount = calculateTotal();

    const { data, error } = await supabase
      .from('bookings')
      .insert({
        user_id: profile?.id,
        vehicle_id: selectedVehicle,
        slot_id: slotId,
        start_time: startDateTime.toISOString(),
        end_time: endDateTime.toISOString(),
        total_amount: totalAmount,
        status: 'confirmed',
      })
      .select()
      .single();

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Booking failed',
        description: error.message,
      });
    } else {
      await supabase
        .from('parking_slots')
        .update({ status: 'reserved' })
        .eq('id', slotId);

      toast({
        title: 'Booking confirmed!',
        description: 'Your parking spot has been reserved.',
      });
      navigate('/bookings');
    }

    setSubmitting(false);
  };

  const timeSlots = Array.from({ length: 24 }, (_, i) => {
    const hour = i.toString().padStart(2, '0');
    return `${hour}:00`;
  });

  const durationOptions = [
    { value: '1', label: '1 hour' },
    { value: '2', label: '2 hours' },
    { value: '3', label: '3 hours' },
    { value: '4', label: '4 hours' },
    { value: '6', label: '6 hours' },
    { value: '8', label: '8 hours' },
    { value: '12', label: '12 hours' },
    { value: '24', label: '1 day' },
    { value: '48', label: '2 days' },
    { value: '72', label: '3 days' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate('/parking-map')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Map
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Booking Form */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Book Parking Spot</CardTitle>
                <CardDescription>
                  Complete the form below to reserve your spot
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Vehicle Selection */}
                <div className="space-y-2">
                  <Label>Select Vehicle</Label>
                  {vehicles.length === 0 ? (
                    <div className="p-4 border rounded-lg text-center">
                      <Car className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground mb-2">
                        No vehicles registered
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate('/vehicles')}
                      >
                        Add Vehicle
                      </Button>
                    </div>
                  ) : (
                    <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a vehicle" />
                      </SelectTrigger>
                      <SelectContent>
                        {vehicles.map((vehicle) => (
                          <SelectItem key={vehicle.id} value={vehicle.id}>
                            {vehicle.license_plate} - {vehicle.make} {vehicle.model}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* Date Selection */}
                <div className="space-y-2">
                  <Label>Select Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          'w-full justify-start text-left font-normal',
                          !selectedDate && 'text-muted-foreground'
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {selectedDate ? format(selectedDate, 'PPP') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={(date) => date && setSelectedDate(date)}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Time Selection */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Time</Label>
                    <Select value={startTime} onValueChange={setStartTime}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {timeSlots.map((time) => (
                          <SelectItem key={time} value={time}>
                            {time}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Duration</Label>
                    <Select value={duration} onValueChange={setDuration}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {durationOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Booking Summary */}
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Booking Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Slot Info */}
                <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                  <div className="w-14 h-14 bg-teal-100 rounded-lg flex items-center justify-center">
                    <MapPin className="h-7 w-7 text-teal-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{slot?.slot_number}</h3>
                    <p className="text-muted-foreground">
                      Floor {slot?.floor} - Zone {slot?.zone}
                    </p>
                    <p className="text-sm text-muted-foreground capitalize">
                      {slot?.slot_type.replace('_', ' ')}
                    </p>
                  </div>
                </div>

                {/* Booking Details */}
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Date</span>
                    <span>{format(selectedDate, 'PPP')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Time</span>
                    <span>{startTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration</span>
                    <span>
                      {durationOptions.find((d) => d.value === duration)?.label}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Rate</span>
                    <span>${slot?.hourly_rate}/hr</span>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span className="text-teal-600">${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>

                <Button
                  className="w-full bg-teal-600 hover:bg-teal-700"
                  size="lg"
                  onClick={handleSubmit}
                  disabled={submitting || !selectedVehicle}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'Confirm Booking'
                  )}
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  By confirming, you agree to our terms and conditions
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
