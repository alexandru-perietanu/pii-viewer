export type PiiRecord = Record<string, string[]>;

export interface DataSources {
  documents: string[];
  databases: string[];
  emails: string[];
  chats: string[];
}

export interface Person {
  id: number;
  name: string;
  pii: PiiRecord;
  dataSources: DataSources;
}
