import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Package, Truck, PackageCheck, MapPin, User, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

type TrackingEvent = {
  status: 'Order Placed' | 'In Transit' | 'Arrived at Hub' | 'Out for Delivery' | 'Delivered';
  timestamp: string;
  location: string;
  icon: React.ReactNode;
};

const mockTrackingData: Record<string, TrackingEvent[]> = {
  'SR-1672531200000': [
    { status: 'Order Placed', timestamp: '2023-01-01 10:00 AM', location: 'City A Bus Terminal', icon: <Package/> },
    { status: 'In Transit', timestamp: '2023-01-01 10:30 AM', location: 'Highway 101', icon: <Truck/> },
    { status: 'Arrived at Hub', timestamp: '2023-01-01 12:30 PM', location: 'City B Distribution Center', icon: <Package/> },
    { status: 'Out for Delivery', timestamp: '2023-01-01 01:00 PM', location: 'City B Local', icon: <Truck/> },
    { status: 'Delivered', timestamp: '2023-01-01 01:45 PM', location: 'Recipient Address', icon: <PackageCheck/> },
  ],
  'default': [
    { status: 'Order Placed', timestamp: '2023-10-26 09:00 AM', location: 'Downtown Hub', icon: <Package/> },
    { status: 'In Transit', timestamp: '2023-10-26 09:15 AM', location: 'Main Street', icon: <Truck/> },
    { status: 'Delivered', timestamp: '2023-10-26 09:45 AM', location: 'Tech Park', icon: <PackageCheck/> },
  ]
};

export default function TrackParcelPage({ params }: { params: { id: string } }) {
  const trackingId = params.id;
  const trackingHistory = mockTrackingData[trackingId] || mockTrackingData['default'];
  const currentStatusIndex = trackingHistory.length - 1;

  return (
    <div className="container py-8 md:py-12">
      <Card className="mx-auto max-w-3xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl md:text-3xl">Tracking Details</CardTitle>
          <CardDescription>Tracking ID: <span className="font-mono font-medium text-primary">{trackingId}</span></CardDescription>
          <div className="pt-2">
            <h3 className="text-lg font-semibold text-foreground">Current Status: <span className="text-primary">{trackingHistory[currentStatusIndex].status}</span></h3>
            <p className="text-sm text-muted-foreground">{trackingHistory[currentStatusIndex].timestamp} at {trackingHistory[currentStatusIndex].location}</p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            <div>
              <h4 className="mb-4 font-headline text-xl font-semibold">Delivery Progress</h4>
              <div className="relative pl-6">
                {trackingHistory.map((event, index) => (
                  <div key={index} className="relative flex items-start pb-8">
                    {/* Vertical line */}
                    {index < trackingHistory.length -1 && <div className="absolute left-[11px] top-[28px] h-full w-0.5 bg-border" />}
                    
                    {/* Icon and status circle */}
                    <div className="z-10 flex h-6 w-6 items-center justify-center rounded-full bg-background">
                      <div className={cn("flex h-5 w-5 items-center justify-center rounded-full", index <= currentStatusIndex ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                        {event.icon}
                      </div>
                    </div>
                    
                    <div className="ml-6">
                      <p className={cn("font-semibold", index <= currentStatusIndex ? "text-foreground" : "text-muted-foreground")}>{event.status}</p>
                      <p className="text-sm text-muted-foreground">{event.timestamp}</p>
                      <p className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3 w-3" />{event.location}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="mb-4 font-headline text-xl font-semibold">Agent Information</h4>
              <div className="flex items-center space-x-4 rounded-md border p-4">
                <div className="flex-shrink-0">
                  <User className="h-10 w-10 text-primary" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">Alex Green</p>
                  <p className="text-sm text-muted-foreground">Bus Driver / Delivery Agent</p>
                </div>
                <Button variant="outline" size="icon">
                  <Phone className="h-4 w-4" />
                </Button>
              </div>
            </div>

             <Separator />

             <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">Issue with your delivery?</p>
                <Button variant="destructive">Report a Problem</Button>
             </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
