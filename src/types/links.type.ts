export interface ILinkBase {
  _id: string;
  category: string;
  title: string;
  url: string;
  visibleToInterns: boolean;
  assignedTo: string[];
  priority?: number;
}


export type TLinkFormValues = Omit<ILinkBase, "_id">;