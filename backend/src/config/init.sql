-- AutoHub Car Marketplace — Database Schema
-- Run this file once to create all tables and seed data

USE myapp;

-- ─────────────────────────────────────────────
-- USERS TABLE
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL UNIQUE,
  username   VARCHAR(80)  NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  role       ENUM("User","Admin") NOT NULL DEFAULT "User",
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────────
-- CARS TABLE
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cars (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  title            VARCHAR(200) NOT NULL,
  brand            VARCHAR(80)  NOT NULL,
  model            VARCHAR(100) NOT NULL,
  year             SMALLINT     NOT NULL,
  price            DECIMAL(12,2) NOT NULL,
  mileage          INT           NOT NULL DEFAULT 0,
  fuel_type        ENUM("Petrol","Diesel","Electric","Hybrid") NOT NULL DEFAULT "Petrol",
  transmission     ENUM("Automatic","Manual")                  NOT NULL DEFAULT "Automatic",
  body_type        ENUM("SUV","Sedan","Hatchback","Coupe","Electric","Truck") NOT NULL DEFAULT "Sedan",
  color            VARCHAR(80)  NOT NULL DEFAULT "White",
  location         VARCHAR(150) NOT NULL DEFAULT "",
  image_url        TEXT,
  description      TEXT,
  features         JSON,
  seller_name      VARCHAR(100) NOT NULL DEFAULT "",
  seller_phone     VARCHAR(30)  NOT NULL DEFAULT "",
  seller_email     VARCHAR(150) NOT NULL DEFAULT "",
  seller_type      ENUM("Dealer","Individual") NOT NULL DEFAULT "Individual",
  is_featured      TINYINT(1) NOT NULL DEFAULT 0,
  is_sold          TINYINT(1) NOT NULL DEFAULT 0,
  created_by_user_id INT NULL,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ─────────────────────────────────────────────
-- SEED: DEFAULT ADMIN USER  (password = Password123)
-- ─────────────────────────────────────────────
INSERT IGNORE INTO users (id, name, email, username, password, role) VALUES
(1, "Demo Admin",  "admin@demo.com",    "admin",   "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lihC", "Admin"),
(2, "John Doe",    "john@example.com",  "johndoe", "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lihC", "User");

-- ─────────────────────────────────────────────
-- SEED: SAMPLE CARS
-- ─────────────────────────────────────────────
INSERT IGNORE INTO cars (id, title, brand, model, year, price, mileage, fuel_type, transmission, body_type, color, location, image_url, description, features, seller_name, seller_phone, seller_email, seller_type, is_featured, is_sold, created_by_user_id) VALUES
(1,
  "2023 BMW 3 Series 330i M Sport", "BMW", "3 Series 330i", 2023, 48500.00, 14500,
  "Petrol", "Automatic", "Sedan", "Portimao Blue", "San Francisco, CA",
  "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
  "Pristine condition BMW 330i with M Sport Package, Panoramic Sunroof, Harman Kardon Sound, and Head-Up Display. Single owner, dealer serviced with full logbooks.",
  JSON_ARRAY("Leather Seats","Navigation System","Apple CarPlay / Android Auto","Sunroof","Adaptive Cruise Control","Lane Assist","Heated Seats"),
  "Bay Area Premium Motors", "+1 (555) 234-5678", "sales@bayareapremium.com", "Dealer", 1, 0, 1
),
(2,
  "2024 Tesla Model Y Long Range AWD", "Tesla", "Model Y", 2024, 43900.00, 8200,
  "Electric", "Automatic", "SUV", "Pearl White Multi-Coat", "Austin, TX",
  "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1200&q=80",
  "Like-new Tesla Model Y Long Range with Dual Motor AWD. Enhanced Autopilot included, pristine black interior, 19-inch Gemini Wheels.",
  JSON_ARRAY("Full Self-Driving Capability","All-Glass Roof","Premium Audio","Heated Steering Wheel","360 Parking Cameras","Keyless Entry"),
  "Alex Rivera", "+1 (555) 876-5432", "alex.rivera@email.com", "Individual", 1, 0, 2
),
(3,
  "2022 Mercedes-Benz C300 4MATIC", "Mercedes-Benz", "C-Class C300", 2022, 41200.00, 26000,
  "Petrol", "Automatic", "Sedan", "Obsidian Black", "New York, NY",
  "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=80",
  "Executive luxury sedan loaded with AMG line styling, Burmester 3D Surround Sound, ambient 64-color lighting, and digital instrument cluster.",
  JSON_ARRAY("AMG Line Exterior","Burmester Sound","Digital Light Package","Wireless Charging","Active Brake Assist","Blind Spot Monitor"),
  "Manhattan Auto Gallery", "+1 (555) 345-6789", "contact@manhattanautogallery.com", "Dealer", 0, 0, 1
),
(4,
  "2023 Toyota RAV4 Hybrid XSE", "Toyota", "RAV4 Hybrid", 2023, 36800.00, 18400,
  "Hybrid", "Automatic", "SUV", "Magnetic Gray", "Seattle, WA",
  "https://images.unsplash.com/photo-1581540222194-0def2dda95b8?auto=format&fit=crop&w=1200&q=80",
  "Exceptional fuel economy with all-weather AWD capability. Two-tone paint, SofTex trimmed sports seats, and JBL premium audio.",
  JSON_ARRAY("Toyota Safety Sense 2.5","JBL Premium Audio","Panoramic View Monitor","Power Liftgate","Heated Front Seats","Roof Rails"),
  "Sarah Jenkins", "+1 (555) 456-7890", "sarah.j@email.com", "Individual", 1, 0, 2
),
(5,
  "2021 Porsche 911 Carrera S Coupe", "Porsche", "911 Carrera S", 2021, 118000.00, 12100,
  "Petrol", "Automatic", "Coupe", "Guards Red", "Miami, FL",
  "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
  "Iconic sports car perfection. 3.0L Twin-Turbo Flat-6 with 443 hp, Sport Chrono Package, PASM Sport Suspension, Sport Exhaust System.",
  JSON_ARRAY("Sport Chrono Package","Sport Exhaust","BOSE Surround Sound","18-Way Adaptive Sport Seats","Carbon Interior Trim"),
  "Exotic Motors Miami", "+1 (555) 789-0123", "sales@exoticmotorsmiami.com", "Dealer", 1, 0, 1
),
(6,
  "2023 Audi Q5 45 TFSI Quattro Prestige", "Audi", "Q5 Prestige", 2023, 45500.00, 21000,
  "Petrol", "Automatic", "SUV", "Mythos Black Metallic", "Chicago, IL",
  "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1200&q=80",
  "Top-tier Prestige trim with Audi Virtual Cockpit Plus, Matrix-design LED headlights, Bang & Olufsen 3D sound.",
  JSON_ARRAY("Virtual Cockpit","Bang & Olufsen Audio","Ventilated Seats","Head-Up Display","Top View Camera System","Quattro AWD"),
  "Windy City Auto", "+1 (555) 678-9012", "info@windycityauto.com", "Dealer", 0, 0, 1
);
