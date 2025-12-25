export interface ArchiveFolder {
  id: string;
  title: string;
  parentId: string | null;
  createdAt: string;
  children?: ArchiveFolder[];
}

export interface PhysicalLocation {
  id: string;
  title: string;
  cabinet: string;
  shelf: string;
  box: string;
}

export interface Document {
  id: string;
  title: string;
  filePath: string;
  tags: string[];
  ownerUserId: string;
  folderId: string | null;
  physicalLocationId: string | null;
  createdAt: string;
  folder?: ArchiveFolder;
  physicalLocation?: PhysicalLocation;
  ownerUser?: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

