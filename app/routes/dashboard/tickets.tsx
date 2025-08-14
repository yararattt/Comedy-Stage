// src/features/tickets/DashboardTickets.tsx
import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "~/api/context/AuthContext";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardFooter } from "~/components/ui/card";
import { Download } from "lucide-react";
import { getMyTickets, type Ticket } from "./service/ticketService";
import {
  PDFDownloadLink,
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { Font } from "@react-pdf/renderer";
import Roboto from "../../assets/Roboto-Regular.ttf";

Font.register({
  family: "Roboto",
  fonts: [{ src: Roboto, fontWeight: 400 }],
});

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: "Roboto",
  },
  header: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: "center",
  },
  text: {
    fontSize: 12,
    marginBottom: 10,
  },
});

// PDF документ
const TicketPdf = ({ ticket }: { ticket: Ticket }) => (
  <Document>
    <Page style={styles.page}>
      <Text style={styles.header}>Ваш билет</Text>
      <View>
        <Text style={styles.text}>Мероприятие: {ticket.event.name}</Text>
        <Text style={styles.text}>
          Дата: {new Date(ticket.event.start_time).toLocaleString()}
        </Text>
        <Text style={styles.text}>Место: {ticket.event.venue.name}</Text>
        <Text style={styles.text}>Адрес: {ticket.event.venue.address}</Text>
        <Text style={styles.text}>Цена: {ticket.event.price} руб.</Text>
      </View>
    </Page>
  </Document>
);

export default function DashboardTickets() {
  const { user } = useContext(AuthContext);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    loadTickets(user.id);
  }, [user]);

  async function loadTickets(userId: number) {
    setLoading(true);
    try {
      const tickets = await getMyTickets(userId);
      setTickets(tickets);
    } catch (err) {
      console.error("Failed to load tickets", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col p-6 bg-background">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My tickets</h1>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : tickets.length === 0 ? (
        <div className="text-center text-muted-foreground">
          You don't have tickets now
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tickets.map((ticket) => (
            <Card key={ticket.id} className="shadow-sm">
              <CardContent className="space-y-2">
                <h3 className="text-lg font-semibold">{ticket.event.name}</h3>
                <p className="text-sm">
                  Date: {new Date(ticket.event.start_time).toLocaleString()}
                </p>
                <p className="text-sm">Venue: {ticket.event.venue.name}</p>
                <p className="text-sm">Price: {ticket.event.price} руб.</p>
              </CardContent>
              <CardFooter className="flex justify-end">
                <PDFDownloadLink
                  document={<TicketPdf ticket={ticket} />}
                  fileName={`ticket-${ticket.id}.pdf`}
                >
                  {({ loading }) => (
                    <Button variant="outline" disabled={loading}>
                      <Download className="mr-2 h-4 w-4" />
                      {loading ? "Loading..." : "Download PDF"}
                    </Button>
                  )}
                </PDFDownloadLink>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
