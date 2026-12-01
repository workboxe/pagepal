// Sample shops and listings, standing in for the server until one exists.
import { app } from "./app";
import type { Opportunity, Service, Shop } from "./types";

const names: Record<Service["key"], string> = {
  print_bw: "Black & white printing", print_color: "Colour printing", binding_spiral: "Spiral binding",
  binding_hard: "Hard cover binding", lamination: "Lamination", stapling: "Stapling", photocopy: "Photocopy",
};
const services = (prices: Partial<Record<Service["key"], number>>) =>
  (Object.entries(prices) as [Service["key"], number][]).map(([key, price]): Service => ({
    key, price, label: names[key], unit: key.startsWith("print") ? "page" : "copy",
  }));

const sixDays = [1, 2, 3, 4, 5, 6];
const fiveDays = [1, 2, 3, 4, 5];

export const shops: Shop[] = [
  {
    id: "swiftprint", name: "SwiftPrint Akoka", campus: "University of Lagos", location: "Akoka, beside UNILAG main gate",
    address: "12 St Finbarr's College Road, Akoka, Lagos", distance: 0.8, rating: 4.8, reviews: 214, phone: "0803 111 2244",
    open: "08:00", close: "20:00", days: sixDays, pickupNote: `Counter 2, ask for the ${app.name} shelf.`, accepting: true,
    ownerEmail: app.shopEmail,
    services: services({ print_bw: 25, print_color: 120, binding_spiral: 400, binding_hard: 1500, lamination: 200, stapling: 50 }),
  },
  {
    id: "oau-corner", name: "OAU Print Corner", campus: "Obafemi Awolowo University", location: "Angola Hall road, Ife",
    address: "Angola Hall Road, OAU Ile-Ife", distance: 1.2, rating: 4.4, reviews: 77, phone: "0813 220 7745",
    open: "09:00", close: "18:00", days: sixDays, pickupNote: "Yellow kiosk opposite Angola Hall.", accepting: true,
    services: services({ print_bw: 20, print_color: 90, binding_spiral: 350, stapling: 40 }),
  },
  {
    id: "brightpage", name: "BrightPage Yaba", campus: "Yaba College of Technology", location: "Herbert Macaulay Way, Yaba",
    address: "48 Herbert Macaulay Way, Yaba, Lagos", distance: 1.6, rating: 4.6, reviews: 158, phone: "0812 445 9087",
    open: "07:30", close: "19:00", days: sixDays, pickupNote: "Front desk, mention your order code.", accepting: true,
    services: services({ print_bw: 20, print_color: 100, binding_spiral: 350, stapling: 40 }),
  },
  {
    id: "campuscopy", name: "CampusCopy Hub", campus: "University of Ibadan", location: "UI Faculty of Science, Ibadan",
    address: "Faculty of Science complex, UI, Ibadan", distance: 2.4, rating: 4.7, reviews: 96, phone: "0705 332 1180",
    open: "08:00", close: "17:30", days: fiveDays, pickupNote: "Ask at the science faculty kiosk.", accepting: true,
    services: services({ print_bw: 30, print_color: 140, binding_spiral: 500, lamination: 250 }),
  },
  {
    id: "zikprint", name: "ZikPrint Nsukka", campus: "University of Nigeria", location: "Zik's Flat, UNN Nsukka",
    address: "Zik's Flat shopping complex, UNN", distance: 3.1, rating: 4.5, reviews: 132, phone: "0806 774 5521",
    open: "08:00", close: "20:00", days: sixDays, pickupNote: "Shop 4, beside the filling station.", accepting: true,
    services: services({ print_bw: 25, print_color: 110, binding_spiral: 450, binding_hard: 1600, lamination: 200, stapling: 50 }),
  },
  {
    id: "abu-central", name: "ABU Central Prints", campus: "Ahmadu Bello University", location: "Samaru main campus, Zaria",
    address: "Samaru market road, ABU Zaria", distance: 4.3, rating: 4.3, reviews: 64, phone: "0809 118 3320",
    open: "08:30", close: "18:30", days: fiveDays, pickupNote: "Main counter, bring your pickup code.", accepting: true,
    services: services({ print_bw: 30, print_color: 130, binding_spiral: 450, lamination: 220 }),
  },
];

export const categories = ["All", "Scholarship", "Internship", "Competition", "Event", "Training", "Student program"];

export const opportunities: Opportunity[] = [
  {
    id: "mtn-scholarship", category: "Scholarship", sponsored: true, organiser: "MTN Foundation",
    title: "MTN Foundation Scholarship 2026", deadline: "2026-12-19", location: "Nationwide", applyUrl: "https://www.mtn.ng/scholarships/",
    summary: "Full tuition support and a laptop for 200-level undergraduates in public universities.",
    description: "The MTN Foundation Science & Technology Scholarship covers tuition, books and a laptop for high-performing 200-level students in Nigerian public universities. Shortlisted students write an online test before final selection.",
  },
  {
    id: "paystack-design", category: "Internship", sponsored: true, organiser: "Paystack",
    title: "Product design internship (remote)", deadline: "2026-12-31", location: "Remote", applyUrl: "https://paystack.com/careers",
    summary: "A paid 3-month internship for final-year students with a portfolio of student projects.",
    description: "Work with a senior design team on live payment products. Fully remote, 20 hours a week, monthly stipend and a possible conversion to full-time.",
  },
  {
    id: "founders-pitch", category: "Competition", sponsored: false, organiser: "Co-creation Hub",
    title: "Campus Founders Pitch Competition", deadline: "2026-12-12", location: "Lagos", applyUrl: "https://cc-hub.org/",
    summary: "Pitch your student business for a share of ₦2,000,000 in grant funding.",
    description: "Teams of up to three students pitch a working idea to a panel of investors. Finalists get mentorship and the top three teams share ₦2,000,000 in non-equity grants.",
  },
  {
    id: "cv-clinic", category: "Training", sponsored: false, organiser: `${app.name} Campus`,
    title: "Free CV and LinkedIn clinic", deadline: "2026-12-05", location: "Akoka, Lagos",
    summary: "A two-hour session on writing a CV that gets past applicant tracking systems.",
    description: "Bring your current CV. Facilitators review it live and help you tailor it to internship applications. Limited to 40 students per session.",
  },
  {
    id: "google-scholarship", category: "Student program", sponsored: true, organiser: "Google Africa",
    title: "Google Africa Developer Scholarship", deadline: "2027-01-15", location: "Online", applyUrl: "https://gads.andela.com",
    summary: "Free cloud and mobile development learning paths with certification support.",
    description: "Learn at your own pace with Pluralsight and Google mentors. Top learners receive exam scholarships and interview referrals.",
  },
  {
    id: "career-fair", category: "Event", sponsored: false, organiser: "UNILAG Career Centre",
    title: "Campus tech career fair", deadline: "2026-12-08", location: "Akoka, Lagos",
    summary: "Meet 30 hiring teams from Lagos tech companies on campus.",
    description: `Bring printed copies of your CV. Print them at a partner shop from ${app.name} and skip the queue. Recruiters from fintech, health and logistics companies attend.`,
  },
];
