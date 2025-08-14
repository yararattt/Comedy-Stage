import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Calendar } from "~/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { cn } from "~/lib/utils";
import { CalendarDays, MapPin, Search, Ticket } from "lucide-react";
import { format } from "date-fns";
import { Users } from "lucide-react";
import { Card, CardContent } from "~/components/ui/card";
import { getAllVenues } from "../dashboard/service/venueService";
import { getAllEvents } from "../dashboard/service/eventService";
import axios from "axios";

const SEARCH_MODES: Record<string, { placeholder: string; title: string }> = {
  rent: {
    placeholder: "Where do you want to perform?",
    title: "Popular Stages",
  },
  tickets: {
    placeholder: "Search comedy shows near you",
    title: "Upcoming Shows",
  },
};

export default function DashboardMain() {
  const [mode, setMode] = useState<keyof typeof SEARCH_MODES>("rent");
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<
    { place_id: number; display_name: string }[]
  >([]);
  const [showSug, setShowSug] = useState(false);
  const debounce = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }
    if (debounce.current) {
      clearTimeout(debounce.current);
    }
    debounce.current = setTimeout(async () => {
      try {
        const res = await axios.get(
          "https://nominatim.openstreetmap.org/search",
          {
            params: { q: query, format: "json", limit: 5 },
          }
        );
        setSuggestions(res.data);
        setShowSug(true);
      } catch {
        setSuggestions([]);
      }
    }, 300);
    return () => {
      if (debounce.current) {
        clearTimeout(debounce.current);
      }
    };
  }, [query]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(
      `/dashboard/search?mode=${mode}&query=${encodeURIComponent(query)}`
    );
  };

  // Площадки
  const [venues, setVenues] = useState<
    {
      documentId: string;
      id: number;
      name: string;
      description?: string;
      address?: string;
      capacity?: number;
    }[]
  >([]);

  // События (ивенты)
  const [events, setEvents] = useState<
    {
      documentId: string;
      id: number;
      title: string;
      description?: string;
      date: string;
      venue: { id: number; name: string };
    }[]
  >([]);

  // Загрузка площадок при монтировании
  useEffect(() => {
    async function fetchVenues() {
      try {
        const data = await getAllVenues();
        setVenues(data);
      } catch (error) {
        console.error("Ошибка загрузки площадок:", error);
      }
    }
    fetchVenues();
  }, []);

  // Загрузка событий при переключении на вкладку tickets
  useEffect(() => {
    if (mode === "tickets") {
      async function fetchEvents() {
        try {
          const data = await getAllEvents();
          setEvents(
            data.filter((e) => e.documentId && e.id) as unknown as {
              documentId: string;
              id: number;
              title: string;
              description?: string;
              date: string;
              venue: { id: number; name: string };
            }[]
          );
        } catch (error) {
          console.error("Ошибка загрузки событий:", error);
        }
      }
      fetchEvents();
    }
  }, [mode]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.append("mode", mode);
    params.append("query", query); // обязательно добавляем query!
    navigate(`/dashboard/search?${params.toString()}`);
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* Заголовок */}
      <div className="text-center mb-16">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6">
          Your Gateway to Comedy Excellence
        </h1>
        <p className="text-base text-muted-foreground">
          Book venues or get tickets to the best comedy shows
        </p>
      </div>

      {/* Вкладки */}
      <Tabs
        defaultValue="rent"
        value={mode}
        className="w-full max-w-md mx-auto mb-8"
        onValueChange={(value) => setMode(value as keyof typeof SEARCH_MODES)}
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="rent" className="gap-2">
            <MapPin className="h-4 w-4" />
            Rent
          </TabsTrigger>
          <TabsTrigger value="tickets" className="gap-2">
            <Ticket className="h-4 w-4" />
            Tickets
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Форма поиска */}
      <div className="max-w-5xl mx-auto mb-24">
        <form onSubmit={handleSearch}>
          <div className="flex flex-col sm:flex-row">
            <div className="relative flex-1 flex items-center pl-6  border rounded-md bg-white">
              <MapPin className="h-6 w-6 mr-3 text-black" />
              <Input
                className="border-0 focus-visible:ring-0 focus-visible:ring-transparent bg-white text-black text-lg h-16 py-6 placeholder:text-lg"
                placeholder={
                  mode === "rent" ? "Where to perform?" : "Search shows"
                }
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (e.target.value.length >= 3) setShowSug(true);
                }}
                onFocus={() => query.length >= 3 && setShowSug(true)}
                onBlur={() => setTimeout(() => setShowSug(false), 150)}
                autoComplete="off"
              />
              {showSug && suggestions.length > 0 && (
                <ul className="absolute left-0 top-full z-50 bg-white border text-black rounded-md w-full max-h-60 overflow-auto mt-1 shadow-lg">
                  {suggestions.map((s) => (
                    <li
                      key={s.place_id}
                      className="p-2 cursor-pointer hover:bg-gray-200"
                      onMouseDown={() => {
                        setQuery(s.display_name);
                        setShowSug(false);
                      }}
                    >
                      {s.display_name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <Button
              type="submit"
              className="rounded-none sm:rounded-r-md border-0 h-16 px-8 text-lg"
            >
              <Search className="h-6 w-6" />
              Search
            </Button>
          </div>
        </form>
      </div>

      {/* Контент: показываем площадки или события в зависимости от вкладки */}
      <section className="relative">
        <h2 className="text-2xl font-semibold mb-6">
          {SEARCH_MODES[mode].title}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {mode === "rent" ? (
            venues.length === 0 ? (
              <p>Loading venues...</p>
            ) : (
              venues.slice(0, 4).map((venue) => (
                <Link
                  key={venue.id}
                  to={`/dashboard/venue-details/${venue.documentId}`}
                >
                  <Card key={venue.id} className="overflow-hidden relative">
                    <CardContent className="p-0">
                      <div className="aspect-[3/4] relative group cursor-pointer">
                        <img
                          src={`https://picsum.photos/seed/${venue.id}/800/1200`}
                          alt={venue.name}
                          className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                          <h3 className="font-semibold text-lg">
                            {venue.name}
                          </h3>
                          <p className="text-sm text-white/80">
                            {venue.address}
                          </p>
                          {venue.capacity && (
                            <p className="text-sm text-white/80">
                              Capacity: {venue.capacity}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )
          ) : mode === "tickets" ? (
            events.length === 0 ? (
              <p>Loading events...</p>
            ) : (
              events.slice(0, 4).map((event) => (
                <Link
                  key={event.id}
                  to={`/dashboard/event-details/${event.documentId}`}
                >
                  <Card key={event.id} className="overflow-hidden relative">
                    <CardContent className="p-0">
                      <div className="aspect-[3/4] relative group cursor-pointer">
                        <img
                          src={`https://picsum.photos/seed/${event.id}/800/1200`}
                          alt={event.title}
                          className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                          <h3 className="font-semibold text-lg">
                            {event.title}
                          </h3>
                          <p className="text-sm text-white/80">
                            {new Date(event.date).toLocaleString("ru-RU")}
                          </p>
                          <p className="text-sm text-white/80">
                            Venue: {event.venue.name}
                          </p>
                          {event.description && (
                            <p className="mt-1 text-sm text-white/80 truncate">
                              {event.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )
          ) : null}
        </div>
      </section>
    </div>
  );
}
