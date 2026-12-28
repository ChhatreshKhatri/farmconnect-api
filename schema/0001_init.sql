-- FarmConnect D1 (SQLite) initial schema
-- Preserves the relational model from ASP.NET Core / EF Core ApplicationDbContext

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS Users (
  Id TEXT PRIMARY KEY,
  Name TEXT NOT NULL,
  UserName TEXT NOT NULL,
  Email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  PhoneNumber TEXT NOT NULL,
  UserRole TEXT NOT NULL CHECK (UserRole IN ('Owner', 'Supplier')),
  PasswordHash TEXT NOT NULL,
  PasswordSalt TEXT NOT NULL,
  CreatedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_users_email ON Users(Email);

CREATE TABLE IF NOT EXISTS Feeds (
  FeedId INTEGER PRIMARY KEY AUTOINCREMENT,
  FeedName TEXT NOT NULL,
  Type TEXT NOT NULL,
  Description TEXT NOT NULL,
  Quantity INTEGER NOT NULL,
  Unit TEXT NOT NULL,
  PricePerUnit REAL NOT NULL,
  Image TEXT NOT NULL,
  UserId TEXT NOT NULL,
  FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE NO ACTION
);

CREATE INDEX IF NOT EXISTS idx_feeds_user_id ON Feeds(UserId);

CREATE TABLE IF NOT EXISTS Medicines (
  MedicineId INTEGER PRIMARY KEY AUTOINCREMENT,
  MedicineName TEXT NOT NULL,
  Brand TEXT NOT NULL,
  Category TEXT NOT NULL,
  Description TEXT NOT NULL,
  Quantity INTEGER NOT NULL,
  Unit TEXT NOT NULL,
  PricePerUnit REAL NOT NULL,
  Image TEXT NOT NULL,
  UserId TEXT NOT NULL,
  FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE NO ACTION
);

CREATE INDEX IF NOT EXISTS idx_medicines_user_id ON Medicines(UserId);
CREATE UNIQUE INDEX IF NOT EXISTS idx_medicines_name_brand ON Medicines(MedicineName, Brand);

CREATE TABLE IF NOT EXISTS Livestocks (
  LivestockId INTEGER PRIMARY KEY AUTOINCREMENT,
  Name TEXT NOT NULL,
  Species TEXT NOT NULL,
  Age INTEGER NOT NULL,
  Breed TEXT NOT NULL,
  HealthCondition TEXT,
  Location TEXT NOT NULL,
  VaccinationStatus TEXT NOT NULL,
  UserId TEXT NOT NULL,
  FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE NO ACTION
);

CREATE INDEX IF NOT EXISTS idx_livestocks_user_id ON Livestocks(UserId);

CREATE TABLE IF NOT EXISTS Requests (
  RequestId INTEGER PRIMARY KEY AUTOINCREMENT,
  RequestType TEXT NOT NULL,
  FeedId INTEGER,
  MedicineId INTEGER,
  UserId TEXT NOT NULL,
  LivestockId INTEGER,
  Quantity INTEGER NOT NULL,
  Status TEXT NOT NULL,
  RequestDate TEXT NOT NULL,
  FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE NO ACTION,
  FOREIGN KEY (FeedId) REFERENCES Feeds(FeedId) ON DELETE NO ACTION,
  FOREIGN KEY (MedicineId) REFERENCES Medicines(MedicineId) ON DELETE NO ACTION,
  FOREIGN KEY (LivestockId) REFERENCES Livestocks(LivestockId) ON DELETE NO ACTION
);

CREATE INDEX IF NOT EXISTS idx_requests_user_id ON Requests(UserId);

CREATE TABLE IF NOT EXISTS Feedbacks (
  FeedbackId INTEGER PRIMARY KEY AUTOINCREMENT,
  UserId TEXT NOT NULL,
  FeedbackText TEXT NOT NULL,
  Date TEXT NOT NULL,
  FOREIGN KEY (UserId) REFERENCES Users(Id) ON DELETE NO ACTION
);

CREATE INDEX IF NOT EXISTS idx_feedbacks_user_id ON Feedbacks(UserId);
