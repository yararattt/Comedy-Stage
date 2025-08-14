import { Calendar } from "~/components/ui/calendar";
import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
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
import { Form } from "react-router";
import { Footer } from "~/components/footer";
import { Card, CardContent } from "~/components/ui/card";
import { format } from "date-fns";
import { Users } from "lucide-react";
import { ModeToggle } from "~/components/mode-toggle";
import { getAllVenues } from "./dashboard/service/venueService";
import { getAllEvents, type Event } from "./dashboard/service/eventService";
import axios from "axios";

interface SearchConfig {
  placeholder: string;
  title: string;
}

const SEARCH_MODES = {
  rent: {
    placeholder: "Where do you want to perform?",
    title: "Popular Stages",
  },
  tickets: {
    placeholder: "Search comedy shows near you",
    title: "Upcoming Shows",
  },
} as const;

type SearchMode = keyof typeof SEARCH_MODES;

export function meta() {
  return [
    { title: "ComedyStage - Book Your Perfect Venue" },
    {
      name: "description",
      content: "Find and book the perfect comedy venue for your next show.",
    },
  ];
}

export default function Home() {
  const [mode, setMode] = useState<SearchMode>("rent");
  const navigate = useNavigate();
  const [suggestions, setSuggestions] = useState<
    Array<{ place_id: number; display_name: string }>
  >([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  // Площадки
  const [venues, setVenues] = useState<
    {
      id: number;
      name: string;
      description?: string;
      address?: string;
      capacity?: number;
    }[]
  >([]);
  const [searchText, setSearchText] = useState("");

  // События (ивенты)
  const [events, setEvents] = useState<Event[]>([]);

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
          setEvents(data);
        } catch (error) {
          console.error("Ошибка загрузки событий:", error);
        }
      }
      fetchEvents();
    }
  }, [mode]);

  useEffect(() => {
    if (searchText.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    debounceTimeout.current = setTimeout(async () => {
      try {
        const res = await axios.get(
          "https://nominatim.openstreetmap.org/search",
          {
            params: {
              q: searchText,
              format: "json",
              addressdetails: 1,
              limit: 5,
            },
          }
        );
        setSuggestions(res.data);
        setShowSuggestions(true);
      } catch (e) {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);

    return () => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [searchText]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    // Add search parameters if they exist
    const params = new URLSearchParams();
    params.append("mode", mode);
    if (searchText.trim()) params.append("query", searchText.trim());
    navigate(`/search${params.toString() ? "?" + params.toString() : ""}`);
  };

  return (
    <div className="min-h-screen w-full flex flex-col relative isolate bg-background">
      <div className="absolute inset-x-0 top-0 h-[50%] bg-primary -z-10" />
      {/* Header */}
      <header className="w-full border-b border-primary-foreground/10">
        <div className="w-full max-w-[1400px] mx-auto px-4 h-16 flex items-center justify-between text-primary-foreground">
          <div className="font-bold text-xl text-background">ComedyStage</div>
          <div className="flex space-x-2 items-center ">
            <ModeToggle />
            <Link to="/login">
              <Button
                variant="outline"
                size="default"
                className="text-foreground"
              >
                Sign Up
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="w-full max-w-[1400px] mx-auto px-4 py-24 flex-1">
        {/* Title and CTA */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold mb-6 text-background">
            Your Gateway to Comedy Excellence
          </h1>
          <p className="text-xl text-background/80">
            Book venues or get tickets to the best comedy shows
          </p>
        </div>

        {/* Mode Switch */}
        <Tabs
          defaultValue="rent"
          value={mode}
          className="w-full max-w-md mx-auto mb-8"
          onValueChange={(value) => setMode(value as SearchMode)}
        >
          <TabsList className="grid w-full grid-cols-2 bg-primary-foreground/20">
            <TabsTrigger value="rent" className="gap-2 text-primary-foreground">
              <MapPin className="h-4 w-4" />
              Rent
            </TabsTrigger>
            <TabsTrigger
              value="tickets"
              className="gap-2 text-primary-foreground"
            >
              <Ticket className="h-4 w-4" />
              Tickets
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Search Section */}
        <div className="max-w-5xl mx-auto mb-24">
          <Form onSubmit={handleSearch}>
            <div className="relative flex-1 flex items-center pl-6  border rounded-md shadow-sm bg-white">
              <div className="flex-1 flex items-center pl-6 border-r bg-white relative">
                <MapPin className="h-6 w-6 mr-3 text-black" />
                <Input
                  name="query"
                  value={searchText}
                  onChange={(e) => {
                    setSearchText(e.currentTarget.value);
                    if (e.currentTarget.value.length >= 3) {
                      setShowSuggestions(true);
                    }
                  }}
                  placeholder={SEARCH_MODES[mode].placeholder}
                  className="border-0 focus-visible:ring-0 focus-visible:ring-transparent bg-white text-black text-lg h-16 py-6 placeholder:text-lg"
                  style={{ fontSize: "1.125rem" }}
                  autoComplete="off"
                  onFocus={() =>
                    searchText.length >= 3 && setShowSuggestions(true)
                  }
                  onBlur={() => {
                    // Добавляем небольшую задержку для обработки клика на подсказке
                    setTimeout(() => setShowSuggestions(false), 200);
                  }}
                />
                {showSuggestions && suggestions.length > 0 && (
                  <ul className="absolute left-0 top-full z-50 bg-white border text-black rounded-md w-full max-h-60 overflow-auto mt-1 shadow-lg">
                    {suggestions.map((s) => (
                      <li
                        key={s.place_id}
                        className="p-2 cursor-pointer hover:bg-gray-100"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setSearchText(s.display_name);
                          setShowSuggestions(false);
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
                className="text-dark rounded-none sm:rounded-r-md border-0 bg-background hover:bg-background/90 h-16 px-8 text-lg"
              >
                <Search className="h-6 w-6" />
                Search
              </Button>
            </div>
          </Form>
        </div>

        {/* Popular Section */}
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
                  <Card key={venue.id} className="overflow-hidden relative">
                    <CardContent className="p-0">
                      <div className="aspect-[3/4] relative group cursor-pointer">
                        <img
                          src={`https://picsum.photos/seed/${venue.id}/800/1200`}
                          alt={venue.name}
                          className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                        />
                        <Link to="/login" className="absolute inset-0 z-10" />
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
                ))
              )
            ) : mode === "tickets" ? (
              events.length === 0 ? (
                <p>Loading events...</p>
              ) : (
                events.slice(0, 4).map((event) => (
                  <Card key={event.id} className="overflow-hidden relative">
                    <CardContent className="p-0">
                      <div className="aspect-[3/4] relative group cursor-pointer">
                        <img
                          src={`https://picsum.photos/seed/${event.id}/800/1200`}
                          alt={event.title}
                          className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                        />
                        <Link to="/login" className="absolute inset-0 z-10" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                          <h3 className="font-semibold text-lg">
                            {event.title}
                          </h3>
                          <p className="text-sm text-white/80">{event.date}</p>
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
                ))
              )
            ) : null}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
