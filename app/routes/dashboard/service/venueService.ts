import strapi from "../../../api/strapi";
import { AxiosError } from "axios";

export interface Venue {
  id: number;
  documentId: string;
  name: string;
  description?: string;
  address?: string;
  capacity?: number;
  createdAt: string;
  updatedAt: string;
  owner?: number;
  price?: number;
}

export async function getVenueByDocumentId(documentId: string): Promise<Venue | null> {
  try {
    const res = await strapi.get("/venues", {
      params: {
        "filters[documentId][$eq]": documentId,
        populate: "*",
      },
    });

    const data = res.data.data;

    if (!Array.isArray(data) || data.length === 0) return null;

    const item = data[0];

    return {
      id: item.id,
      documentId: item.documentId,
      name: item.name,
      description: item.description,
      address: item.address,
      capacity: item.capacity,
      price: item.price,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      owner: item.owner?.id ?? null,
    };
  } catch (error) {
    console.error("Error in getVenueByDocumentId:", error);
    throw new Error("Failed to load venue");
  }
}


export async function getAllVenues(): Promise<Venue[]> {
  try {
    const res = await strapi.get("/venues", {
      params: {
        populate: "*",//offset add
      },
    });

    return res.data.data.map((item: any) => ({
      id: item.id,
      documentId: item.documentId ?? item.attributes?.documentId,
      name: item.name ?? item.attributes?.name ?? "",
      description: item.description ?? item.attributes?.description,
      address: item.address ?? item.attributes?.address,
      capacity: item.capacity ?? item.attributes?.capacity,
      price: item.price ?? item.attributes?.price,
      createdAt: item.createdAt ?? item.attributes?.createdAt,
      updatedAt: item.updatedAt ?? item.attributes?.updatedAt,
      owner: item.owner?.id ?? item.attributes?.owner?.data?.id ?? null,
    }));
  } catch (error: unknown) {
    throw new Error("Failed to load venues");
  }
}

export async function getVenuesByUser(userId: number): Promise<Venue[]> {
  try {
    const res = await strapi.get<{
      data: Array<Venue & { documentId?: string }>;
      meta: any;
    }>("/venues", {
      params: {
        "filters[owner][id]": userId,
        populate: "*",
      },
    });

    console.log("Strapi venues response:", res.data);

    return res.data.data.map((item) => ({
      id: item.id,
      documentId: item.documentId,
      name: item.name,
      description: (item as any).description,
      address: (item as any).address,
      capacity: (item as any).capacity,
      price: (item as any).price,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      owner: (item as any).owner?.id ?? userId,
    }));
  } catch (error: unknown) {
    console.error("Error fetching venues:", error, (error as any)?.response?.data);
    const message =
      error instanceof AxiosError
        ? error.response?.data?.error?.message || error.message
        : "Unknown error occurred";
    throw new Error(`Failed to fetch venues: ${message}`);
  }
}

export async function createVenue(data: {
  name: string;
  description: string;
  address: string;
  capacity: number;
  price: number;
  owner: number;
}): Promise<Venue> {
  try {
    const res = await strapi.post("/venues", {
        data: {
          name: data.name,
          description: data.description,
          address: data.address,
          capacity: data.capacity,
          price: data.price,
          owner: { id: data.owner },
        },
      }
    );
    const e = res.data.data;
    console.log("Venue creation response:", res.data.data);

    return {
      id: e.id,
      documentId: e.documentId,
      name: e.name,
      description: e.description,
      address: e.address,
      capacity: e.capacity,
      price: e.price,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
      owner: e.owner?.id ?? data.owner,
    };
  } catch (error: unknown) {
  console.error("Venue creation error full:", error);
  const message =
    error instanceof AxiosError
      ? error.response?.data?.error?.message || error.message
      : error instanceof Error
      ? error.message
      : "Unknown error occurred";
  throw new Error(`Failed to create venue: ${message}`);
}

}


export async function deleteVenue(documentId: string): Promise<void> {
  try {
    await strapi.delete(`/venues/${documentId}`);
  } catch (error: unknown) {
    const message =
      error instanceof AxiosError
        ? error.response?.data?.error?.message || error.message
        : "Unknown error occurred";
    throw new Error(`Failed to delete venue: ${message}`);
  }
}
