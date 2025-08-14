import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "~/components/ui/dialog";

interface VenueModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (data: {
    name: string;
    description: string;
    address: string;
    capacity: number;
    price: number;
  }) => Promise<void>;
}

export function VenueModal({ open, onClose, onCreate }: VenueModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [capacity, setCapacity] = useState<number>(0);
  const [price, setPrice] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Для подсказок
  const [suggestions, setSuggestions] = useState<
    Array<{ place_id: number; display_name: string }>
  >([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  // Запрос к Nominatim с дебаунсом
  useEffect(() => {
    if (address.length < 3) {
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
              q: address,
              format: "json",
              addressdetails: 1,
              limit: 5,
            },
          }
        );
        setSuggestions(res.data);
        setShowSuggestions(true);
      } catch (e) {
        console.error("Nominatim error", e);
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);

    // Очистка таймаута при размонтировании
    return () => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [address]);

  const handleSelectSuggestion = (suggestion: { display_name: string }) => {
    setAddress(suggestion.display_name);
    setShowSuggestions(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await onCreate({ name, description, address, capacity, price });
      setName("");
      setDescription("");
      setAddress("");
      setCapacity(0);
      setPrice(0);
      onClose();
    } catch (err: any) {
      setError("Ошибка при создании площадки");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add venue</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
          autoComplete="off"
        >
          <Input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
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

          <div className="relative">
            <Input
              placeholder="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              disabled={loading}
              required
              onFocus={() => address.length >= 3 && setShowSuggestions(true)}
            />
            {showSuggestions && suggestions.length > 0 && (
              <ul className="absolute z-50 bg-background border rounded-md w-full max-h-60 overflow-auto mt-1">
                {suggestions.map((s) => (
                  <li
                    key={s.place_id}
                    className="p-2 cursor-pointer hover:bg-gray-900"
                    onClick={() => handleSelectSuggestion(s)}
                  >
                    {s.display_name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Input
            type="number"
            placeholder="Capacity"
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
            required
            min={1}
            disabled={loading}
          />

          <Input
            type="number"
            placeholder="Price"
            value={price === 0 ? "" : price}
            onChange={(e) => setPrice(Number(e.target.value))}
            required
            min={0}
            disabled={loading}
          />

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
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
