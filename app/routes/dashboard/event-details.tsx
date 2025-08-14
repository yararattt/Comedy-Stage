import { useParams, Link } from "react-router-dom";
import { Button } from "~/components/ui/button";
import { useEffect, useState, useContext } from "react";
import { getEventByDocumentId, type Event } from "./service/eventService";
import { AuthContext } from "~/api/context/AuthContext";
import { buyTicket } from "./service/ticketService";

export default function EventDetails() {
  const { user } = useContext(AuthContext);
  const { documentId } = useParams<{ documentId: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!documentId) {
      setError("ID события не указан");
      setLoading(false);
      return;
    }

    getEventByDocumentId(documentId)
      .then((e) => {
        if (!e) {
          setError("Событие не найдено");
          setEvent(null);
        } else {
          setEvent(e);
          setError(null);
        }
      })
      .catch(() => {
        setError("Ошибка при загрузке данных");
        setEvent(null);
      })
      .finally(() => setLoading(false));
  }, [documentId]);

  const handleBuyTicket = async () => {
    if (!user || !event) {
      alert("Пожалуйста, войдите в систему, чтобы купить билет");
      return;
    }
    try {
      await buyTicket(user.id, event.documentId!);
      alert("Билет успешно куплен!");
      // Можно обновить список билетов или состояние, если нужно
    } catch (err: any) {
      alert("Ошибка при покупке билета: " + err.message);
    }
  };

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

  if (!event)
    return (
      <div className="max-w-4xl mx-auto p-6">
        Событие не найдено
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
            <h1 className="text-4xl font-bold mb-4">{event.title}</h1>
            <p className="text-lg text-muted-foreground mb-2">
              <strong>Date:</strong>{" "}
              {new Date(event.date).toLocaleString("ru-RU")}
            </p>
            <p className="text-lg text-muted-foreground mb-2">
              <strong>Venue:</strong> {event.venue?.name ?? "Не указано"}
            </p>
            <p className="text-lg text-muted-foreground mb-2">
              <strong>Price: </strong>
              {event.price}
            </p>
            <p className="text-lg text-muted-foreground mb-6">
              {event.description ?? "Нет описания"}
            </p>
          </div>
          <Button asChild>
            <Button onClick={handleBuyTicket} className="self-start">
              Buy ticket
            </Button>
          </Button>
        </div>

        <div className="w-96 h-[480px] rounded-lg overflow-hidden shadow-md">
          <img
            src={`https://picsum.photos/seed/${event.id}/800/1200`}
            alt={event.title}
            className="object-cover w-full h-full transition-transform duration-300 hover:scale-105"
          />
        </div>
      </div>
    </div>
  );
}
