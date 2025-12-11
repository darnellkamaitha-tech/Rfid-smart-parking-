import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabase';
import { MapPin, Car, Zap, Accessibility, Loader2 } from 'lucide-react';

interface ParkingSlot {
  id: string;
  slot_number: string;
  floor: number;
  zone: string;
  slot_type: 'standard' | 'compact' | 'handicap' | 'ev_charging';
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  hourly_rate: number;
  daily_rate: number;
  x_position: number | null;
  y_position: number | null;
}

export function ParkingMapPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFloor, setSelectedFloor] = useState('1');
  const [selectedZone, setSelectedZone] = useState('all');
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);

  const fetchSlots = async () => {
    let query = supabase
      .from('parking_slots')
      .select('*')
      .eq('floor', parseInt(selectedFloor))
      .order('slot_number');

    if (selectedZone !== 'all') {
      query = query.eq('zone', selectedZone);
    }

    const { data, error } = await query;

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to fetch parking slots',
      });
    } else {
      setSlots(data as ParkingSlot[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSlots();

    const channel = supabase
      .channel('parking_slots_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'parking_slots' },
        () => {
          fetchSlots();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedFloor, selectedZone]);

  const getSlotColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-500 hover:bg-green-600';
      case 'occupied':
        return 'bg-red-500';
      case 'reserved':
        return 'bg-yellow-500';
      case 'maintenance':
        return 'bg-gray-500';
      default:
        return 'bg-gray-300';
    }
  };

  const getSlotIcon = (type: string) => {
    switch (type) {
      case 'ev_charging':
        return <Zap className="h-4 w-4" />;
      case 'handicap':
        return <Accessibility className="h-4 w-4" />;
      case 'compact':
        return <Car className="h-3 w-3" />;
      default:
        return <Car className="h-4 w-4" />;
    }
  };

  const handleSlotClick = (slot: ParkingSlot) => {
    if (slot.status === 'available') {
      setSelectedSlot(slot);
    }
  };

  const handleBookSlot = () => {
    if (selectedSlot) {
      navigate(`/booking/${selectedSlot.id}`);
    }
  };

  const availableCount = slots.filter((s) => s.status === 'available').length;
  const occupiedCount = slots.filter((s) => s.status === 'occupied').length;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Parking Map</h1>
            <p className="text-muted-foreground mt-1">
              Select an available spot to book
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Select value={selectedFloor} onValueChange={setSelectedFloor}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Floor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Floor 1</SelectItem>
                <SelectItem value="2">Floor 2</SelectItem>
                <SelectItem value="3">Floor 3</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedZone} onValueChange={setSelectedZone}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Zone" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Zones</SelectItem>
                <SelectItem value="A">Zone A</SelectItem>
                <SelectItem value="B">Zone B</SelectItem>
                <SelectItem value="C">Zone C</SelectItem>
                <SelectItem value="D">Zone D</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-4 h-4 rounded bg-green-500" />
              <div>
                <p className="text-2xl font-bold">{availableCount}</p>
                <p className="text-sm text-muted-foreground">Available</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-4 h-4 rounded bg-red-500" />
              <div>
                <p className="text-2xl font-bold">{occupiedCount}</p>
                <p className="text-sm text-muted-foreground">Occupied</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-4 h-4 rounded bg-yellow-500" />
              <div>
                <p className="text-2xl font-bold">
                  {slots.filter((s) => s.status === 'reserved').length}
                </p>
                <p className="text-sm text-muted-foreground">Reserved</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-4 h-4 rounded bg-gray-500" />
              <div>
                <p className="text-2xl font-bold">
                  {slots.filter((s) => s.status === 'maintenance').length}
                </p>
                <p className="text-sm text-muted-foreground">Maintenance</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Parking Grid */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Floor {selectedFloor} - {selectedZone === 'all' ? 'All Zones' : `Zone ${selectedZone}`}</CardTitle>
                <CardDescription>Click on a green slot to select it</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
                  </div>
                ) : slots.length === 0 ? (
                  <div className="text-center py-12">
                    <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No parking slots found</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-5 md:grid-cols-8 gap-2">
                    {slots.map((slot) => (
                      <button
                        key={slot.id}
                        onClick={() => handleSlotClick(slot)}
                        disabled={slot.status !== 'available'}
                        className={`
                          aspect-square rounded-lg flex flex-col items-center justify-center text-white text-xs font-medium
                          transition-all duration-200
                          ${getSlotColor(slot.status)}
                          ${slot.status === 'available' ? 'cursor-pointer transform hover:scale-105' : 'cursor-not-allowed opacity-80'}
                          ${selectedSlot?.id === slot.id ? 'ring-4 ring-teal-400 ring-offset-2' : ''}
                        `}
                      >
                        {getSlotIcon(slot.slot_type)}
                        <span className="mt-1">{slot.slot_number}</span>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Selected Slot Details */}
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Slot Details</CardTitle>
                <CardDescription>
                  {selectedSlot ? 'Review and book this slot' : 'Select a slot to view details'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedSlot ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center">
                        <MapPin className="h-8 w-8 text-green-600" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold">{selectedSlot.slot_number}</h3>
                        <p className="text-muted-foreground">Zone {selectedSlot.zone}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Type</span>
                        <Badge variant="outline" className="capitalize">
                          {selectedSlot.slot_type.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Floor</span>
                        <span>{selectedSlot.floor}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Hourly Rate</span>
                        <span className="font-semibold">${selectedSlot.hourly_rate}/hr</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Daily Rate</span>
                        <span className="font-semibold">${selectedSlot.daily_rate}/day</span>
                      </div>
                    </div>

                    <Button
                      className="w-full bg-teal-600 hover:bg-teal-700"
                      onClick={handleBookSlot}
                    >
                      Book This Slot
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Click on an available (green) slot to see details and book
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Legend */}
            <Card className="mt-4">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Legend</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-4 h-4 rounded bg-green-500" />
                  <span>Available</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-4 h-4 rounded bg-red-500" />
                  <span>Occupied</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-4 h-4 rounded bg-yellow-500" />
                  <span>Reserved</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-4 h-4 rounded bg-gray-500" />
                  <span>Maintenance</span>
                </div>
                <div className="border-t pt-2 mt-2 space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Car className="h-4 w-4" />
                    <span>Standard</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Zap className="h-4 w-4" />
                    <span>EV Charging</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Accessibility className="h-4 w-4" />
                    <span>Accessible</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
