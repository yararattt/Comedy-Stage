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
import { getAllVenues, type Venue } from "./dashboard/service/venueService";
import { getAllEvents, type Event } from "./dashboard/service/eventService";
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

export function normalizeForSearch(str: string): string {
  return str
    .toLocaleLowerCase() // регистр
    .normalize("NFD") // Unicode Normalization Form D
    .replace(/[\u0300-\u036f]/g, "") // выкидываем диакритики
    .replace(/\s+/g, " ") // лишние пробелы в нормальный пробел
    .trim();
}

export function meta() {
  return [
    { title: "Search Results - ComedyStage" },
    {
      name: "description",
      content: "Find the perfect venue for your comedy show",
    },
  ];
}

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = (searchParams.get("mode") as "rent" | "tickets") || "rent";
  const queryRaw = searchParams.get("query") || "";
  const query = normalizeForSearch(queryRaw);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize filters from URL parameters
  const [date, setDate] = useState<Date | undefined>(() => {
    const dateParam = searchParams.get("date");
    return dateParam ? new Date(dateParam) : undefined;
  });

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        if (mode === "rent") {
          let data = await getAllVenues();
          if (query) {
            data = data.filter((venue) => {
              const nName = normalizeForSearch(venue.name);
              const nDescr = normalizeForSearch(venue.description || "");
              const nAddr = normalizeForSearch(venue.address || "");
              return (
                nName.includes(query) ||
                nDescr.includes(query) ||
                nAddr.includes(query)
              );
            });
          }
          setVenues(data);
          setEvents([]);
        } else {
          let data = await getAllEvents();
          if (query) {
            data = data.filter((event) => {
              const nTitle = normalizeForSearch(event.title);
              const nDescr = normalizeForSearch(event.description || "");
              const nVenue = normalizeForSearch(event.venue.name);
              const nAddr = normalizeForSearch(event.venue.address || "");
              return (
                nTitle.includes(query) ||
                nDescr.includes(query) ||
                nVenue.includes(query) ||
                nAddr.includes(query)
              );
            });
          }
          setEvents(data);
          setVenues([]);
        }
      } catch {
        setError("Ошибка загрузки данных");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [mode, date, query]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header Section */}
      <header className="sticky top-0 z-30 w-full border-b bg-background">
        <div className="w-full max-w-[1400px] mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="font-bold text-xl text-primary">
              ComedyStage
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link to="/login">
                {mode === "rent" ? "List your venue" : "List your event"}
              </Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/signup">Sign Up</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Listings Section */}
        <div className="w-full md:w-3/5 lg:w-7/12 p-4 overflow-y-auto">
          <div className="max-w-[1400px] mx-auto">
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-2xl text-background font-bold mb-6">
                {mode === "rent" ? "Venues" : "Events"}
              </h1>
              {loading && <p>Загрузка...</p>}
              {error && <p className="text-red-600">{error}</p>}
            </div>

            {!loading && mode === "rent" && venues.length === 0 && (
              <p>Площадки не найдены.</p>
            )}

            {!loading && mode === "tickets" && events.length === 0 && (
              <p>События не найдены.</p>
            )}

            {!loading && mode === "rent" && venues.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-black">
                {venues.map((venue) => (
                  <div key={venue.id} className="group">
                    <div className="relative aspect-square rounded-xl overflow-hidden mb-3">
                      <img
                        src={`https://picsum.photos/seed/${venue.id}/800/1200`}
                        alt={venue.name}
                        className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                      />
                      <Link to="/login" className="absolute inset-0 z-10" />
                    </div>

                    <div>
                      <div className="flex justify-between items-start">
                        <h3 className="font-semibold">{venue.name}</h3>
                      </div>
                      <p className="text-muted-foreground text-sm">
                        {venue.description}
                      </p>
                      <p className="text-sm mt-1">
                        <span className="font-semibold">{venue.address}</span>
                      </p>
                      <p className="text-sm mt-1">Capacity: {venue.capacity}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && mode === "tickets" && events.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-background">
                {events.map((events) => (
                  <div key={events.id} className="group">
                    <div className="relative aspect-square rounded-xl overflow-hidden mb-3">
                      <img
                        src={`https://picsum.photos/seed/${events.id}/800/1200`}
                        alt={events.title}
                        className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                      />
                      <Link to="/login" className="absolute inset-0 z-10" />
                    </div>

                    <div>
                      <div className="flex justify-between items-start">
                        <h3 className="font-semibold text-black">
                          {events.title}
                        </h3>
                      </div>
                      <p className="text-muted-foreground text-sm">
                        {events.description}
                      </p>
                      <p className="text-sm mt-1">
                        <span className="font-semibold text-black">
                          Venue: {events.venue.name}
                        </span>
                      </p>
                      <p className="text-sm mt-1 text-black">
                        {new Date(events.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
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

      <Footer />
    </div>
  );
}
