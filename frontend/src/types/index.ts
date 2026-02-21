export type Client = {
  id: string;
  name: string;
  email?: string;
  taxId?: string;
  phone?: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Engagement = {
  id: string;
  status: string;
  clientId: string;
  client?: Client;
  lineOfServiceId: string;
  lineOfService?: LineOfService;
  ownerId?: string;
  owner?: { id: string; username: string; email: string };
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
};

export type Note = {
  id: string;
  content: string;
  authorId: string;
  author?: { id: string; username: string };
  clientId?: string;
  client?: Client;
  engagementId?: string;
  engagement?: Engagement;
  createdAt: string;
  updatedAt: string;
};

export type DocumentMetadata = {
  id: string;
  name: string;
  uri: string;
  clientId?: string;
  client?: Client;
  engagementId?: string;
  engagement?: Engagement;
  createdAt: string;
};

export type LineOfService = {
  id: string;
  name: string;
};

export type DashboardStats = {
  clientsByService: { name: string; value: number }[];
  engagementPipeline: { name: string; value: number }[];
  summary: {
    totalClients: number;
    activeEngagements: number;
    totalDocuments: number;
  };
};
