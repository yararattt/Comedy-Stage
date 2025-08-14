import React, { useEffect, useState } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "~/components/ui/dialog";
import { getAllVenues, type Venue } from "../service/venueService";
import { Calendar } from "lucide-react";

interface EventModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (data: {
    title: string;
    description: string;
    date: string;
    status: string;
    venue: { documentId: string };
    price: number;
  }) => Promise<void>;
  userId: number;
}

export function EventModal({
  open,
  onClose,
  onCreate,
  userId,
}: EventModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [venue, setVenue] = useState<string>("");
  const [price, setPrice] = useState<number | "">("");
  const [venues, setVenues] = useState<Venue[]>([]);
  console.log(venues);
  const selectedVenue = venues.find((v) => v.documentId === venue);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    getAllVenues()
      .then(setVenues)
      .catch(() => setVenues([]));
  }, [open, userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await onCreate({
        title,
        description,
        date,
        status,
        venue: { documentId: venue },
        price: Number(price),
      });
      setTitle("");
      setDescription("");
      setDate("");
      setVenue("");
      setPrice("");
      onClose();
    } catch (err) {
      setError("Error while adding the event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add event</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            placeholder="Name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            disabled={loading}
          />
          <Input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            disabled={loading}
          />
          <Input
            type="number"
            min="0"
            placeholder="Price"
            value={price}
            onChange={(e) =>
              setPrice(e.target.value === "" ? "" : Number(e.target.value))
            }
            required
            disabled={loading}
          />
          <Input
            type="datetime-local"
            placeholder="Date and time"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            disabled={loading}
            className="pr-10"
          />
          <Calendar
            size={20}
            className="absolute top-3/5 right-48 text-foreground pointer-events-none"
          />
          <select
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            disabled={loading}
            className="border rounded px-2 py-1 bg-background"
            required
          >
            <option value="">Choose the venue</option>
            {venues.map((v) => (
              <option key={v.documentId} value={v.documentId}>
                {v.name}
              </option>
            ))}
          </select>
          {error && <div className="text-red-600 text-sm">{error}</div>}
          <DialogFooter>
            <Button
              variant="ghost"
              type="button"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading || venue === ""}>
              {loading ? "Add..." : "Add"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
