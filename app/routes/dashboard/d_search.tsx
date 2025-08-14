import { Link, useSearchParams } from "react-router-dom";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Separator } from "~/components/ui/separator";
import { Slider } from "~/components/ui/slider";
import { Switch } from "~/components/ui/switch";
import { Label } from "~/components/ui/label";
import { Badge } from "~/components/ui/badge";
import { cn } from "~/lib/utils";
import {
  CalendarDays,
  ChevronLeft,
  Filter,
  Heart,
  MapPin,
  Search,
  Star,
  Users,
  X,
} from "lucide-react";
import { useState, useEffect } from "react";
import { Form } from "react-router";
import { Footer } from "~/components/footer";
import { format } from "date-fns";
import { getAllVenues, type Venue } from "./service/venueService";
import { getAllEvents, type Event } from "./service/eventService";

export function meta() {
  return [
    { title: "Search Results - ComedyStage" },
    {
      name: "description",
      content: "Find the perfect venue for your comedy show",
    },
  ];
}

export function normalize(str: string) {
  return str
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function DashboardSearch() {
  const [params] = useSearchParams();
  const mode = (params.get("mode") as "rent" | "tickets") || "rent";
  const [venues, setVenues] = useState<Venue[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rawQuery = params.get("query") || "";
  const query = normalize(decodeURIComponent(rawQuery));

  useEffect(() => {
    (async () => {
      setLoading(true);

      if (mode === "rent") {
        let all = await getAllVenues();
        if (query) {
          all = all.filter((v) => {
            const nName = normalize(v.name);
            const nDesc = normalize(v.description || "");
            const nAddr = normalize(v.address || "");
            return (
              nName.includes(query) ||
              nDesc.includes(query) ||
              nAddr.includes(query)
            );
          });
        }
        setVenues(all);
      } else {
        let all = await getAllEvents();
        if (query) {
          all = all.filter((e) => {
            const nTitle = normalize(e.title);
            const nDesc = normalize(e.description || "");
            const nVname = normalize(e.venue.name);
            const nVaddr = normalize((e.venue as any).address || "");
            return (
              nTitle.includes(query) ||
              nDesc.includes(query) ||
              nVname.includes(query) ||
              nVaddr.includes(query)
            );
          });
        }
        setEvents(all);
      }

      setLoading(false);
    })();
  }, [mode, query]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header Section */}
      <header className="sticky top-0 z-30 w-full border-b bg-background">
        <div className="w-full max-w-[1400px] mx-auto px-4 h-16 flex items-center">
          {/* Кнопка с выравниванием вправо */}
          <div className="flex justify-end flex-grow">
            <Button variant="outline" size="sm" asChild>
              <Link
                to={mode === "rent" ? "/dashboard/venues" : "/dashboard/events"}
              >
                {mode === "rent" ? "List your venue" : "List your event"}
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Listings Section */}
        <div className="w-full md:w-3/5 lg:w-7/12 p-4 overflow-y-auto">
          <div className="max-w-[1400px] mx-auto">
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-2xl text-foreground font-bold mb-6">
                {mode === "rent" ? "Venues" : "Events"}
              </h1>
              {loading && <p>Loading...</p>}

              {!loading && mode === "rent" && venues.length === 0 && (
                <p>No venues found.</p>
              )}
              {!loading && mode === "tickets" && events.length === 0 && (
                <p>No events found.</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {!loading &&
                mode === "rent" &&
                venues.map((v) => (
                  <Link
                    key={v.id}
                    to={`/dashboard/venue-details/${v.documentId}`}
                  >
                    <div className="group">
                      <div className="aspect-square rounded-xl overflow-hidden mb-2">
                        <img
                          src={`https://picsum.photos/seed/${v.id}/800/800`}
                          alt={v.name}
                          className="object-cover w-full h-full"
                        />
                      </div>
                      <h3 className="font-semibold">{v.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {v.address}
                      </p>
                    </div>
                  </Link>
                ))}

              {!loading &&
                mode === "tickets" &&
                events.map((e) => (
                  <Link
                    key={e.id}
                    to={`/dashboard/event-details/${e.documentId}`}
                  >
                    <div className="group">
                      <div className="aspect-square rounded-xl overflow-hidden mb-2">
                        <img
                          src={`https://picsum.photos/seed/${e.id}/800/800`}
                          alt={e.title}
                          className="object-cover w-full h-full"
                        />
                      </div>
                      <h3 className="font-semibold">{e.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        Venue: {(e.venue as any).name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {(e.venue as any).address}
                      </p>
                    </div>
                  </Link>
                ))}
            </div>
          </div>
        </div>

        {/* Map Section */}
        <div className="hidden md:block md:w-2/5 lg:w-5/12 bg-muted relative">
          <div className="sticky top-32 h-[calc(100vh-8rem)] w-full">
            <div className="h-full w-full flex items-center justify-center">
              <div className="text-center">
                <MapPin className="h-12 w-12 mx-auto text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2">Interactive Map</h3>
                <p className="text-muted-foreground">
                  Map component would go here, showing venue locations
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
