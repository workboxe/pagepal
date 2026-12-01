import { useState } from "react";
import { app } from "@/data/app";
import { useAccount } from "@/data/store";
import type { Doc } from "@/data/types";
import { useToast } from "@/ui/toast";
import { pickPdfs } from "./upload";

// The upload button shared by the documents list and the first step of an order.
export function useUpload(onAdded?: (documents: Omit<Doc, "userId">[]) => void) {
  const { dispatch } = useAccount();
  const toast = useToast();
  const [uploading, setUploading] = useState(false);

  const upload = async () => {
    setUploading(true);
    try {
      const { documents, rejected } = await pickPdfs();
      for (const document of documents) dispatch({ type: "addDocument", document });
      if (documents.length) onAdded?.(documents);
      if (rejected.length) toast(`${rejected[0]} is not a PDF. ${app.name} prints PDF documents.`, true);
      else if (documents.length) toast(documents.length > 1 ? "Documents added" : "Document added");
    } catch {
      toast("Upload failed. Please try again.", true);
    }
    setUploading(false);
  };
  return { upload, uploading };
}
