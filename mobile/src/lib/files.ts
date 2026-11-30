import type { DocumentItem } from "@shared/types";

export const isPdf = (file: DocumentItem) => file.ext === "pdf";
export const isImage = (file: DocumentItem) => ["jpg", "jpeg", "png"].includes(file.ext);
export const canPreview = (file: DocumentItem) => !!file.uri && (isPdf(file) || isImage(file));
