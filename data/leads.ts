export type LeadStatus = "New" | "Contacted" | "Won";

export type Lead = {
  id: string;
  name: string;
  phone: string;
  status: LeadStatus;
  note: string;
};

export const initialLeads: Lead[] = [
  {
    id: "1",
    name: "Ali Raza",
    phone: "03001234567",
    status: "New",
    note: "Callback after 6 PM",
  },
];