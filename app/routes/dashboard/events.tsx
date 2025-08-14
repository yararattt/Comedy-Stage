import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "~/api/context/AuthContext";
import { Link } from "react-router-dom";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardFooter } from "~/components/ui/card";
import { Trash2, Edit2, Eye } from "lucide-react";
import {
  getEventsByUser,
  deleteEvent,
  createEvent,
  type Event,
} from "./service/eventService";
import { EventModal } from "./modal/modalEvent";

export interface CreateEventInput {
  title: string;
  description?: string;
  date: string;
  venue: { documentId: string };
  price: number;
}

export default function DashboardEvents() {
  const { user } = useContext(AuthContext);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    loadEvents(user.id);
  }, [user]);

  async function loadEvents(userId: number) {
    setLoading(true);
    try {
      const events = await getEventsByUser(userId);
      setEvents(events);
    } catch (err) {
      console.error("Failed to load events", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(documentId: string) {
    if (!window.confirm("Delete this event?")) return;
    try {
      await deleteEvent(documentId);
      setEvents((prev) => prev.filter((e) => e.documentId !== documentId));
    } catch (err) {
      console.error("Delete failed", err);
    }
  }

  async function handleCreateEvent(data: CreateEventInput) {
    if (!user) return;
    try {
      const newEvent = await createEvent({
        ...data,
        comedian: user.id,
      });
      setEvents((prev) => [newEvent, ...prev]);
      setModalOpen(false);
    } catch (err) {
      console.error("Create event failed", err);
    }
  }

  return (
    <div className="min-h-screen flex flex-col p-6 bg-background">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My events</h1>
        <Button onClick={() => setModalOpen(true)}>Add event</Button>
      </div>
      <EventModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={handleCreateEvent}
        userId={user?.id ?? 0}
      />

      {/* Content */}
      {loading ? (
        <div>Loading...</div>
      ) : events.length === 0 ? (
        <div className="text-center text-muted-foreground">
          You don't have events now
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <Card key={event.id} className="shadow-sm">
              <CardContent>
                <h3 className="text-lg font-semibold">{event.title}</h3>
                <p className="text-sm text-muted-foreground">
                  Date: {new Date(event.date).toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">
                  Price: {event.price}
                </p>
                <p className="text-sm text-muted-foreground">
                  Venue: {event.venue?.name ?? "Не указано"}
                </p>
              </CardContent>
              <CardFooter className="flex justify-end space-x-2">
                <Button
                  variant="destructive"
                  size="icon"
                  title="Cancel"
                  onClick={() => handleDelete(event.documentId!)}
                >
                  <Trash2 size={16} />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
