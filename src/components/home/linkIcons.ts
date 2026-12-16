import type { ComponentType } from "react";
import {
  AlignVerticalJustifyCenter,
  File,
  Github,
  Linkedin,
  Trello,
  User,
} from "lucide-react";

export const linkIconPack: {
  [key: string]: ComponentType<any>;
} = {
  LINKEDIN: Linkedin,
  GITHUB: Github,
  PORTFOLIO: User,
  DOCUMENT: File,
  TRELLO: Trello,
  OTHER: AlignVerticalJustifyCenter,
};

export const getLinkIcon = (category: string) =>
  linkIconPack[category] || AlignVerticalJustifyCenter;
