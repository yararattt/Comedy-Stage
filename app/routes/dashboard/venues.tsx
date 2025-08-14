import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "~/api/context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardFooter } from "~/components/ui/card";
import { Trash2, Edit2, Eye } from "lucide-react";
import {
  getVenuesByUser,
  deleteVenue,
  type Venue,
  createVenue,
} from "../dashboard/service/venueService";
import { VenueModal } from "./modal/modalVenue";

export default function DashboardVenues() {
  const { user } = useContext(AuthContext);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    loadVenues(user.id);
  }, [user]);

  async function loadVenues(userId: number) {
    setLoading(true);
    try {
      const venues = await getVenuesByUser(userId);
      setVenues(venues);
    } catch (err) {
      console.error("Failed to load venues", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(documentId: string) {
    if (!window.confirm("Delete this venue?")) return;
    try {
      await deleteVenue(documentId);
      setVenues((prev) => prev.filter((v) => v.documentId !== documentId));
    } catch (err) {
      console.error("Delete failed", err);
    }
  }

  async function handleCreateVenue(data: {
    name: string;
    description: string;
    address: string;
    capacity: number;
    price: number;
  }) {
    if (!user) return;
    try {
      const newVenue = await createVenue({ ...data, owner: user.id });
      setVenues((v) => [newVenue, ...v]);
      setModalOpen(false);
    } catch (err) {
      console.error(err);
      alert("Error while adding the venue");
    }
  }

  return (
    <div className="min-h-screen flex flex-col p-6 bg-background">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My venues</h1>
        <Button onClick={() => setModalOpen(true)}>Add venue</Button>
      </div>
      <VenueModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={handleCreateVenue}
      />

      {/* Content */}
      {loading ? (
        <div>Loading...</div>
      ) : venues.length === 0 ? (
        <div className="text-center text-muted-foreground">
          You don't have venues now
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {venues.map((venue) => (
            <Card key={venue.id} className="shadow-sm">
              <CardContent>
                <h3 className="text-lg font-semibold">{venue.name}</h3>
                <p className="text-sm text-muted-foreground">
                  Adress: {venue.address}
                </p>
                <p className="text-sm text-muted-foreground">
                  Capacity: {venue.capacity} чел.
                </p>
                <p className="text-sm text-muted-foreground">
                  Price: {venue.price}
                </p>
              </CardContent>
              <CardFooter className="flex justify-end space-x-2">
                <Button
                  variant="destructive"
                  size="icon"
                  title="Удалить"
                  onClick={() => handleDelete(venue.documentId)}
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
