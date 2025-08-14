import { useParams, Link } from "react-router-dom";
import { Button } from "~/components/ui/button";
import { useEffect, useState } from "react";
import { getVenueByDocumentId, type Venue } from "./service/venueService";

export default function VenueDetails() {
  const { documentId } = useParams<{ documentId: string }>();
  const [venue, setVenue] = useState<Venue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!documentId) {
      setError("ID площадки не указан");
      setLoading(false);
      return;
    }

    getVenueByDocumentId(documentId)
      .then((v) => {
        if (!v) {
          setError("Площадка не найдена");
          setVenue(null);
        } else {
          setVenue(v);
          setError(null);
        }
      })
      .catch(() => {
        setError("Ошибка при загрузке данных");
        setVenue(null);
      })
      .finally(() => setLoading(false));
  }, [documentId]);

  if (loading) return <div>Загрузка...</div>;

  if (error)
    return (
      <div className="max-w-4xl mx-auto p-6 text-red-500">
        Ошибка: {error}
        <Button className="mt-4" asChild>
          <Link to="/">Вернуться на главную</Link>
        </Button>
      </div>
    );

  if (!venue)
    return (
      <div className="max-w-4xl mx-auto p-6">
        Площадка не найдена
        <Button className="mt-4" asChild>
          <Link to="/">Вернуться на главную</Link>
        </Button>
      </div>
    );

  return (
    <div className="flex justify-center items-center min-h-screen p-6">
      <div className="max-w-5xl w-full border border-gray-300 rounded-lg shadow-lg p-8 flex gap-8">
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-4">{venue.name}</h1>
            <p className="text-lg text-muted-foreground mb-2">
              <strong>Address:</strong> {venue.address ?? "Не указан"}
            </p>
            <p className="text-lg text-muted-foreground mb-2">
              <strong>Capacity:</strong> {venue.capacity ?? "Не указана"}
            </p>
            <p className="text-lg text-muted-foreground mb-2">
              <strong>Price: </strong>
              {venue.price}
            </p>
            <p className="text-lg text-muted-foreground mb-2">
              {venue.description ?? "Нет описания"}
            </p>
          </div>
          <Button asChild>
            <Link to={`/dashboard/events`} className="self-start">
              Book
            </Link>
          </Button>
        </div>

        <div className="w-96 h-[480px] rounded-lg overflow-hidden shadow-md">
          <img
            src={`https://picsum.photos/seed/${venue.id}/800/1200`}
            alt={venue.name}
            className="object-cover w-full h-full transition-transform duration-300 hover:scale-105"
          />
        </div>
      </div>
    </div>
  );
}
