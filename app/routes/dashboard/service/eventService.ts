import strapi from "~/api/strapi";
import { AxiosError } from "axios";
import type { CreateEventInput } from "../events";

export interface Event {
  id?: number;
  documentId?: string;
  title: string;
  description?: string;
  date: string;
  venue: { documentId: string; name: string, address?: string; };
  comedian?: number;
  price: number;
}

// Получить все события
export async function getAllEvents(): Promise<Event[]> {
  try {
    const res = await strapi.get("/events", {
      params: {
        populate: {
          venue: {
            fields: ["documentId", "name", "address"],
          },
        },
        fields: ["id", "documentId", "name", "description", "start_time", "price"],
      },
    });

    return res.data.data.map((item: any) => ({
      id: item.id,
      documentId: item.documentId,
      title: item.name,
      description: item.description,
      date: item.start_time,
venue: item.venue,
      comedian: item.comedian?.data?.id,
      price: item.price,
    }));
  } catch (error: unknown) {
    console.error("getAllEvents error:", error);
    const message =
      error instanceof AxiosError
        ? error.response?.data?.error?.message || error.message
        : error instanceof Error
        ? error.message
        : "Unknown error occurred";
    throw new Error(`Failed to fetch all events: ${message}`);
  }
}

// Получить события пользователя (комика)
export async function getEventsByUser(userId: number): Promise<Event[]> {
  try {
const res = await strapi.get("/events", {
  params: {
    "filters[comedian][id]": userId,
    populate: {
      venue: {
        fields: ["documentId", "name", "address"],
      },
    },
    fields: ["id", "documentId", "name", "description", "start_time", "price"],
  },
});

return res.data.data.map((item: any) => ({
  id: item.id,
  documentId: item.documentId,
  title: item.name,
  description: item.description,
  date: item.start_time,
  venue: item.venue
    ? {
        documentId: item.venue.documentId,
        name: item.venue.name,
        address: item.venue.address,
      }
    : { documentId: "", name: "", address: "" },
  comedian: item.comedian?.data?.id ?? userId,
  price: item.price,
}));
  } catch (error: unknown) {
    console.error("getEventsByUser error:", error);
    const message =
      error instanceof AxiosError
        ? error.response?.data?.error?.message || error.message
        : error instanceof Error
        ? error.message
        : "Unknown error occurred";
    throw new Error(`Failed to fetch events: ${message}`);
  }
}

// Получить одно событие по documentId
export async function getEventByDocumentId(documentId: string): Promise<Event | null> {
  try {
    const res = await strapi.get(`/events/${documentId}`, {
      params: {
        populate: {
          venue: {
            fields: ["documentId", "name", "address"],
          },
        },
        fields: ["id", "documentId", "name", "description", "start_time", "price"],
      },
    });

    const data = res.data.data;
    if (!data) return null;

    return {
      id: data.id,
      documentId: data.documentId,
      title: data.name,
      description: data.description,
      date: data.start_time,
      venue: data.venue,
      comedian: data.comedian?.data?.documentId ?? null,
      price: data.price,
    };
  } catch (error) {
    console.error("Error fetching event by documentId:", error);
    return null;
  }
}

// Создать событие
export async function createEvent(data: CreateEventInput & { comedian: number }): Promise<Event> {
  try {
    const res = await strapi.post("/events", {
    data: {
      name: data.title,
      description: data.description,
      start_time: data.date,
      venue: data.venue.documentId,
      comedian: data.comedian,
      price: data.price,
    },
    populate: "venue",
  });

  const e = res.data.data;
  return {
    id: e.id,
    documentId: e.documentId,
    title: e.name,
    description: e.description,
    date: e.start_time,
    venue: {
      documentId: e.venue?.data?.attributes?.documentId ?? "",
      name: e.venue?.data?.attributes?.name ?? "",
    },
    comedian: e.comedian?.data?.id ?? null,
    price: e.price,
  };
  } catch (error: unknown) {
    const message =
      error instanceof AxiosError
        ? error.response?.data?.error?.message || error.message
        : error instanceof Error
        ? error.message
        : "Unknown error occurred";
    throw new Error(`Failed to create event: ${message}`);
  }
}

export async function deleteEvent(documentId: string): Promise<void> {
  try {
    await strapi.delete(`/events/${documentId}`);
  } catch (error: unknown) {
    const message =
      error instanceof AxiosError
        ? error.response?.data?.error?.message || error.message
        : "Unknown error occurred";
    throw new Error(`Failed to delete event: ${message}`);
  }
}
