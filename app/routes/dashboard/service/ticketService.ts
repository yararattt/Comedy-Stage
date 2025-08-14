import strapi from "~/api/strapi";
import { AxiosError } from "axios";

export interface Ticket {
  id: number;
  event: {
    id: number;
    documentId: string;
    name: string;
    start_time: string;
    price: number;
    venue: {
      id: number;
      name: string;
      address: string;
    };
  };
}

export async function buyTicket(
  userId: number,
  eventDocumentId: string
): Promise<Ticket> {
  try {
    // Если поле `event` в Strapi настроено как UID→Event.documentId,
    // то можем просто передать строковый documentId:
    const res = await strapi.post("/tickets", {
      data: {
        user: userId,
        event: eventDocumentId,        // строковый UID
      },
      // Вот здесь точно так же, как в createEvent, положим populate в тело:
      populate: {
        event: {
          populate: { venue: true },
          fields: ["id", "documentId", "name", "start_time", "price"],
        },
      },
    });

    const e = res.data.data;
    return {
      id: e.id,
      event: {
        id: e.event?.data?.id,
        documentId: e.event?.data?.attributes?.documentId,
        name: e.event?.data?.attributes?.name,
        start_time: e.event?.data?.attributes?.start_time,
        price: e.event?.data?.attributes?.price,
        venue: {
          id: e.event?.data?.attributes?.venue?.data?.id,
          name: e.event?.data?.attributes?.venue?.data?.attributes?.name,
          address:
            e.event?.data?.attributes?.venue?.data?.attributes?.address,
        },
      },
    };
  } catch (error: unknown) {
    const message =
      error instanceof AxiosError
        ? error.response?.data?.error?.message || error.message
        : error instanceof Error
        ? error.message
        : "Unknown error occurred";
    throw new Error(`Failed to buy ticket: ${message}`);
  }
}

export async function getMyTickets(userId: number): Promise<Ticket[]> {
  try {
    const res = await strapi.get("/tickets", {
      params: {
        filters: {
          user: userId,
        },
        populate: {
          event: {
            populate: {
              venue: {
                fields: ["id", "name", "address"],
              },
            },
            fields: [
              "id",
              "documentId",
              "name",
              "start_time",
              "price"
            ],
          },
        },
      },
    });

    return res.data.data.map((item: any) => ({
      id: item.id,
      event: {
        id: item.event?.id,
        documentId: item.event?.documentId ?? "",
        name: item.event?.name ?? "",
        start_time: item.event?.start_time,
        price: item.event?.price,
        venue: {
          id: item.event?.venue?.id,
          name: item.event?.venue?.name,
          address: item.event?.venue?.address,
        },
      },
    }));
  } catch (error: unknown) {
    const message =
      error instanceof AxiosError
        ? error.response?.data?.error?.message || error.message
        : "Unknown error occurred";
    throw new Error(`Failed to fetch tickets: ${message}`);
  }
}
