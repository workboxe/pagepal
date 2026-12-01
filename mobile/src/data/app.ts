// App and company details come from the shared file, so they are changed in one place.
import { brand, demo } from "@shared/data";

export const app = {
  name: brand.name,
  tagline: "Prepare. Choose. Pay. Pick up.",
  welcomeCredit: 2500,
  topUps: [1000, 2000, 5000],
  storageKey: "app.student.v1",
  studentEmail: demo.studentEmail,
  shopEmail: demo.shopEmail,
  adminEmail: demo.adminEmail,
  version: "1.0",
};
